#!/usr/bin/env python3
"""Inspect optional video metadata and required subtitle timing facts."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path


def parse_rate(value: str) -> float | None:
    if not value or value == "0/0":
        return None
    numerator, _, denominator = value.partition("/")
    try:
        return float(numerator) / float(denominator or 1)
    except (ValueError, ZeroDivisionError):
        return None


def display_rotation(stream: dict) -> int | None:
    rotation = stream.get("tags", {}).get("rotate")
    if rotation is None:
        for side_data in stream.get("side_data_list", []):
            if "rotation" in side_data:
                rotation = side_data["rotation"]
                break
    try:
        return int(round(float(rotation))) % 360 if rotation is not None else None
    except (TypeError, ValueError):
        return None


def display_orientation(width: int | None, height: int | None, rotation: int | None) -> tuple[int | None, int | None, str | None]:
    if not width or not height:
        return None, None, None
    display_width, display_height = (height, width) if rotation in {90, 270} else (width, height)
    orientation = "horizontal" if display_width > display_height else "vertical" if display_height > display_width else "square"
    return display_width, display_height, orientation


TIMESTAMP_PATTERN = re.compile(
    r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*"
    r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})"
)


def milliseconds(parts: tuple[str, ...]) -> int:
    h, m, s, ms = map(int, parts)
    return (((h * 60) + m) * 60 + s) * 1000 + ms


def srt_facts(path: Path) -> dict:
    text = path.read_text(encoding="utf-8-sig")
    timestamps = TIMESTAMP_PATTERN.findall(text)
    if not timestamps:
        raise ValueError("no valid subtitle cues or timestamps")

    ranges = [
        (milliseconds(timestamp[:4]), milliseconds(timestamp[4:]))
        for timestamp in timestamps
    ]
    invalid_range = next(((start, end) for start, end in ranges if end < start), None)
    if invalid_range:
        start, end = invalid_range
        raise ValueError(f"cue ends before it starts: {start}ms -> {end}ms")

    first_start_ms = min(start for start, _ in ranges)
    last_end_ms = max(end for _, end in ranges)
    return {
        "path": str(path.resolve()),
        "cue_count": len(ranges),
        "first_start_ms": first_start_ms,
        "last_end_ms": last_end_ms,
        "content_duration_seconds": (last_end_ms - first_start_ms) / 1000,
        "timeline_duration_seconds": last_end_ms / 1000,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("video", nargs="?", type=Path)
    parser.add_argument("--srt", required=True, type=Path)
    args = parser.parse_args()

    if args.video and not args.video.is_file():
        parser.error(f"video not found: {args.video}")
    if not args.srt.is_file():
        parser.error(f"SRT not found: {args.srt}")
    if args.video and not shutil.which("ffprobe"):
        print("ffprobe is required but was not found on PATH", file=sys.stderr)
        return 2

    try:
        subtitle_facts = srt_facts(args.srt)
    except (OSError, UnicodeError, ValueError) as error:
        parser.error(f"invalid SRT: {error}")

    raw: dict = {"streams": []}
    video_facts = None
    if args.video:
        command = [
            "ffprobe", "-v", "error", "-show_entries",
            "format=duration:stream=index,codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate:stream_tags=rotate:stream_side_data=rotation",
            "-of", "json", str(args.video),
        ]
        result = subprocess.run(command, check=True, capture_output=True, text=True)
        raw = json.loads(result.stdout)
        video_stream = next((s for s in raw.get("streams", []) if s.get("codec_type") == "video"), {})
        width = video_stream.get("width")
        height = video_stream.get("height")
        rotation = display_rotation(video_stream)
        display_width, display_height, orientation = display_orientation(width, height, rotation)
        video_facts = {
            "path": str(args.video.resolve()),
            "duration_seconds": float(raw.get("format", {}).get("duration", 0)),
            "width": width,
            "height": height,
            "display_width": display_width,
            "display_height": display_height,
            "rotation_degrees": rotation,
            "orientation": orientation,
            "fps": parse_rate(video_stream.get("avg_frame_rate") or video_stream.get("r_frame_rate", "")),
            "codec": video_stream.get("codec_name"),
        }

    output = {
        "mode": "talking-head" if args.video else "subtitle-only",
        "video": video_facts,
        "streams": raw.get("streams", []),
        "srt": subtitle_facts,
        "note": (
            "Talking-head orientation uses display dimensions after rotation metadata. "
            "Subtitle-only mode has no source orientation and uses SRT timing as its timeline."
        ),
    }
    print(json.dumps(output, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
