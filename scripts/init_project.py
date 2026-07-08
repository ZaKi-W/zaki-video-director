#!/usr/bin/env python3
"""Initialize a neutral starter or integrate its module into a Remotion project."""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path


SKILL_DIR = Path(__file__).resolve().parent.parent
TEMPLATE = SKILL_DIR / "assets" / "remotion-template"


def copy_file(source: Path, destination: Path) -> None:
    if destination.exists():
        raise FileExistsError(f"refusing to overwrite {destination}")
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, destination)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("target", type=Path)
    parser.add_argument("--video", type=Path)
    parser.add_argument("--srt", type=Path)
    args = parser.parse_args()

    for optional in (args.video, args.srt):
        if optional and not optional.is_file():
            parser.error(f"input not found: {optional}")

    target = args.target.resolve()
    target.mkdir(parents=True, exist_ok=True)
    existing = any(target.iterdir())

    if not existing:
        shutil.copytree(TEMPLATE, target, dirs_exist_ok=True)
        mode = "initialized"
    else:
        package = target / "package.json"
        if not package.is_file():
            parser.error("target is not empty and has no package.json; refusing to guess")
        source_module = TEMPLATE / "src" / "direct-talking-head"
        destination_module = target / "src" / "direct-talking-head"
        if destination_module.exists():
            parser.error(f"integration destination already exists: {destination_module}")
        shutil.copytree(source_module, destination_module)
        mode = "integrated"

    if args.video:
        copy_file(args.video, target / "public" / "video.mp4")
    if args.srt:
        copy_file(args.srt, target / "public" / "captions.srt")

    print(f"{mode}: {target}")
    if mode == "integrated":
        print("Register DirectTalkingHead and its calculateMetadata export in the existing Remotion root.")
        print("Confirm @remotion/media and @remotion/captions are installed before typechecking.")
    else:
        print("Place video.mp4 and captions.srt in public/ when they were not supplied.")
        print("Replace example scenes only after the director's plan is approved.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

