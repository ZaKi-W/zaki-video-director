#!/usr/bin/env python3
"""Discover candidate source videos and SRT files inside one workspace."""

from __future__ import annotations

import argparse
import json
from pathlib import Path


VIDEO_EXTENSIONS = {
    ".avi",
    ".m2ts",
    ".m4v",
    ".mkv",
    ".mov",
    ".mp4",
    ".mpeg",
    ".mpg",
    ".mts",
    ".webm",
}
IGNORED_DIRECTORIES = {
    ".git",
    ".hg",
    ".svn",
    ".cache",
    ".next",
    ".turbo",
    "build",
    "coverage",
    "dist",
    "node_modules",
    "out",
}


def is_ignored(path: Path, root: Path) -> bool:
    return any(part in IGNORED_DIRECTORIES for part in path.relative_to(root).parts[:-1])


def relative_paths(paths: list[Path], root: Path) -> list[str]:
    return [path.relative_to(root).as_posix() for path in paths]


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("workspace", nargs="?", type=Path, default=Path.cwd())
    args = parser.parse_args()

    root = args.workspace.resolve()
    if not root.is_dir():
        parser.error(f"workspace not found or not a directory: {root}")

    videos: list[Path] = []
    srts: list[Path] = []
    for path in root.rglob("*"):
        if not path.is_file() or is_ignored(path, root):
            continue
        suffix = path.suffix.lower()
        if suffix in VIDEO_EXTENSIONS:
            videos.append(path)
        elif suffix == ".srt":
            srts.append(path)

    videos.sort(key=lambda path: path.relative_to(root).as_posix().lower())
    srts.sort(key=lambda path: path.relative_to(root).as_posix().lower())
    matching_pairs = [
        {
            "video": video.relative_to(root).as_posix(),
            "srt": srt.relative_to(root).as_posix(),
        }
        for video in videos
        for srt in srts
        if video.stem.casefold() == srt.stem.casefold()
    ]

    if not srts:
        suggested_mode = "missing-subtitle"
    elif len(srts) > 1:
        suggested_mode = "ambiguous"
    elif not videos:
        suggested_mode = "subtitle-only-needs-confirmation"
    elif len(videos) == 1 or len(matching_pairs) == 1:
        suggested_mode = "talking-head"
    else:
        suggested_mode = "ambiguous"

    output = {
        "workspace": str(root),
        "videos": relative_paths(videos, root),
        "srts": relative_paths(srts, root),
        "same_stem_pairs": matching_pairs,
        "suggested_mode": suggested_mode,
        "note": (
            "SRT is always required. Confirm subtitle-only mode when no video exists. "
            "Ask the user to choose when subtitles or video candidates remain ambiguous."
        ),
    }
    print(json.dumps(output, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
