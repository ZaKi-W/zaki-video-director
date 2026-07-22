#!/usr/bin/env python3
"""Initialize the video-director starter or integrate its reusable module."""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path


SKILL_DIR = Path(__file__).resolve().parent.parent
TEMPLATE = SKILL_DIR / "assets" / "remotion-template"
TALKING_HEAD_DEFAULT = "const defaultProps: DirectTalkingHeadProps = talkingHeadDefaultProps;"
SUBTITLE_ONLY_DEFAULT = "const defaultProps: DirectTalkingHeadProps = subtitleOnlyDefaultProps;"


def copy_file(source: Path, destination: Path) -> None:
    if destination.exists():
        raise FileExistsError(f"refusing to overwrite {destination}")
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, destination)


def configure_starter_mode(target: Path, mode: str) -> None:
    root = target / "src" / "Root.tsx"
    text = root.read_text(encoding="utf-8")
    selected = TALKING_HEAD_DEFAULT if mode == "talking-head" else SUBTITLE_ONLY_DEFAULT
    if TALKING_HEAD_DEFAULT not in text:
        raise RuntimeError("template Root.tsx is missing the input-mode marker")
    root.write_text(text.replace(TALKING_HEAD_DEFAULT, selected, 1), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("target", type=Path)
    parser.add_argument("--video", type=Path)
    parser.add_argument("--srt", required=True, type=Path)
    parser.add_argument("--mode", choices=("talking-head", "subtitle-only"))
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
    target.mkdir(parents=True, exist_ok=True)
    existing = any(target.iterdir())

    if not existing:
        shutil.copytree(TEMPLATE, target, dirs_exist_ok=True)
        configure_starter_mode(target, input_mode)
        operation = "initialized"
    else:
        package = target / "package.json"
        if not package.is_file():
            parser.error("target is not empty and has no package.json; refusing to guess")
        source_module = TEMPLATE / "src" / "direct-talking-head"
        destination_module = target / "src" / "direct-talking-head"
        if destination_module.exists():
            parser.error(f"integration destination already exists: {destination_module}")
        shutil.copytree(source_module, destination_module)
        operation = "integrated"

    if args.video:
        copy_file(args.video, target / "public" / "video.mp4")
    copy_file(args.srt, target / "public" / "captions.srt")

    print(f"{operation}: {target}")
    print(f"input mode: {input_mode}")
    if operation == "integrated":
        print("Register DirectTalkingHead and its calculateMetadata export in the existing Remotion root.")
        print(f"Configure the composition props with inputMode={input_mode!r}.")
        print("Confirm @remotion/media and @remotion/captions are installed before typechecking.")
    else:
        print("The starter default props were configured for the selected input mode.")
        print("Replace example scenes only after the director's plan is approved.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
