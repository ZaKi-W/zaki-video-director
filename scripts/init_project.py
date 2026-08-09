#!/usr/bin/env python3
"""Initialize the video-director starter or integrate its reusable module."""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from dataclasses import dataclass
from pathlib import Path


SKILL_DIR = Path(__file__).resolve().parent.parent
TEMPLATE = SKILL_DIR / "assets" / "remotion-template"
TALKING_HEAD_DEFAULT = "const defaultProps: DirectTalkingHeadProps = talkingHeadDefaultProps;"
SUBTITLE_ONLY_DEFAULT = "const defaultProps: DirectTalkingHeadProps = subtitleOnlyDefaultProps;"
MODULE_PATH = Path("src") / "direct-talking-head"
MODULE_DEPENDENCIES = ("@remotion/captions", "@remotion/media", "react", "remotion")


@dataclass(frozen=True)
class ManifestEntry:
    """One source-to-destination copy, prepared before any filesystem writes."""

    source: Path
    destination: Path
    label: str
    prepared_text: str | None = None


def template_files(source_root: Path, destination_root: Path, label: str) -> list[ManifestEntry]:
    return [
        ManifestEntry(source, destination_root / source.relative_to(source_root), label)
        for source in sorted(source_root.rglob("*"))
        if source.is_file()
    ]


def prepare_starter_root(entries: list[ManifestEntry], mode: str) -> list[ManifestEntry]:
    root_source = TEMPLATE / "src" / "Root.tsx"
    selected = TALKING_HEAD_DEFAULT if mode == "talking-head" else SUBTITLE_ONLY_DEFAULT
    prepared: list[ManifestEntry] = []

    for entry in entries:
        if entry.source != root_source:
            prepared.append(entry)
            continue

        root_text = root_source.read_text(encoding="utf-8")
        if TALKING_HEAD_DEFAULT not in root_text:
            raise RuntimeError("template Root.tsx is missing the input-mode marker")
        prepared.append(
            ManifestEntry(
                entry.source,
                entry.destination,
                entry.label,
                root_text.replace(TALKING_HEAD_DEFAULT, selected, 1),
            )
        )

    return prepared


def build_manifest(
    target: Path,
    operation: str,
    mode: str,
    video: Path | None,
    srt: Path,
) -> list[ManifestEntry]:
    if operation == "initialize":
        entries = template_files(TEMPLATE, target, "starter")
        entries = prepare_starter_root(entries, mode)
    else:
        source_module = TEMPLATE / MODULE_PATH
        entries = template_files(source_module, target / MODULE_PATH, "reusable module")

    if video:
        entries.append(ManifestEntry(video, target / "public" / "video.mp4", "video input"))
    entries.append(ManifestEntry(srt, target / "public" / "captions.srt", "caption input"))
    return entries


def display_path(path: Path, target: Path) -> str:
    try:
        return str(path.relative_to(target))
    except ValueError:
        return str(path)


def find_conflicts(
    entries: list[ManifestEntry],
    target: Path,
    operation: str,
) -> list[str]:
    conflicts: list[str] = []
    destinations: dict[Path, int] = {}

    if operation == "integrate" and (target / MODULE_PATH).exists():
        conflicts.append(f"{MODULE_PATH}: reusable module destination already exists")

    for entry in entries:
        destinations[entry.destination] = destinations.get(entry.destination, 0) + 1
        relative = display_path(entry.destination, target)
        if entry.destination.exists():
            kind = "directory" if entry.destination.is_dir() else "file"
            conflicts.append(f"{relative}: destination {kind} already exists")
            continue

        parent = entry.destination.parent
        while True:
            if parent.exists() and not parent.is_dir():
                conflicts.append(
                    f"{relative}: parent path {display_path(parent, target)} is not a directory"
                )
                break
            if parent == target.parent or parent == parent.parent:
                break
            parent = parent.parent

    for destination, count in destinations.items():
        if count > 1:
            conflicts.append(
                f"{display_path(destination, target)}: {count} manifest entries share this destination"
            )

    # Stable de-duplication keeps a partial existing module report readable.
    return list(dict.fromkeys(conflicts))


def apply_manifest(entries: list[ManifestEntry]) -> None:
    for entry in entries:
        entry.destination.parent.mkdir(parents=True, exist_ok=True)
        if entry.prepared_text is None:
            with entry.source.open("rb") as source, entry.destination.open("xb") as destination:
                shutil.copyfileobj(source, destination)
            shutil.copystat(entry.source, entry.destination)
        else:
            with entry.destination.open("x", encoding="utf-8") as destination:
                destination.write(entry.prepared_text)
            shutil.copystat(entry.source, entry.destination)


def missing_module_dependencies(package_file: Path) -> list[str] | None:
    try:
        package = json.loads(package_file.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return None

    declared: set[str] = set()
    for section in ("dependencies", "devDependencies", "peerDependencies"):
        values = package.get(section, {})
        if isinstance(values, dict):
            declared.update(values)
    return [dependency for dependency in MODULE_DEPENDENCIES if dependency not in declared]


def print_manifest(entries: list[ManifestEntry], target: Path, verb: str) -> None:
    print(f"files to {verb} ({len(entries)}):")
    for entry in entries:
        print(f"  {display_path(entry.destination, target)} [{entry.label}]")


def print_integration_hints(target: Path) -> None:
    print("Existing Root.tsx, package.json, Remotion config, and unrelated public files were not changed.")
    print("Manual step: register DirectTalkingHead and calculateDirectTalkingHeadMetadata in your Remotion root.")
    print("Manual step: set the composition inputMode and media props for the selected mode.")
    print("Manual step: set cardSurfaceStyle and liquidGlassBackground from Gate 1.")
    print("Manual step: for talking-head, set speakerVisibilityPreference from Gate 1.")

    missing = missing_module_dependencies(target / "package.json")
    if missing is None:
        print(
            "Dependency check unavailable: inspect package.json and ensure "
            + ", ".join(MODULE_DEPENDENCIES)
            + " are installed with project-compatible versions."
        )
    elif missing:
        print(
            "Dependency check: install the missing packages with project-compatible versions: "
            + ", ".join(missing)
        )
    else:
        print("Dependency check: required module packages are declared in package.json.")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("target", type=Path)
    parser.add_argument("--video", type=Path)
    parser.add_argument("--srt", required=True, type=Path)
    parser.add_argument("--mode", choices=("talking-head", "subtitle-only"))
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="preflight and print the per-file manifest without writing anything",
    )
    args = parser.parse_args()

    for optional in (args.video, args.srt):
        if optional and not optional.is_file():
            parser.error(f"input not found: {optional}")

    input_mode = args.mode or ("talking-head" if args.video else "subtitle-only")
    if input_mode == "subtitle-only" and args.video:
        parser.error("--mode subtitle-only cannot be combined with --video")
    if input_mode == "talking-head" and not args.video:
        parser.error("--mode talking-head requires --video")

    target = args.target.resolve()
    if target.exists() and not target.is_dir():
        parser.error(f"target is not a directory: {target}")

    existing = target.exists() and any(target.iterdir())
    if existing:
        package = target / "package.json"
        if not package.is_file():
            parser.error("target is not empty and has no package.json; refusing to guess")
        operation = "integrate"
    else:
        operation = "initialize"

    try:
        manifest = build_manifest(target, operation, input_mode, args.video, args.srt)
    except RuntimeError as error:
        parser.error(str(error))

    conflicts = find_conflicts(manifest, target, operation)
    if conflicts:
        print("error: destination conflicts found; no files were copied:", file=sys.stderr)
        for conflict in conflicts:
            print(f"  - {conflict}", file=sys.stderr)
        return 2

    action = "initialize" if operation == "initialize" else "integrate"
    print(f"plan: {action} {target}")
    print(f"input mode: {input_mode}")
    print_manifest(manifest, target, "create")

    if args.dry_run:
        print("dry run complete: no files were written.")
        if operation == "integrate":
            print_integration_hints(target)
        else:
            print("The starter Root.tsx would be configured for the selected input mode.")
        return 0

    apply_manifest(manifest)
    completed = "initialized" if operation == "initialize" else "integrated"
    print(f"{completed}: {target}")
    if operation == "integrate":
        print_integration_hints(target)
    else:
        print("The starter default props were configured for the selected input mode.")
        print("Replace example scenes after the Gate 3 director's plan is complete.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
