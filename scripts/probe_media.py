#!/usr/bin/env python3
"""Inspect video metadata and optional SRT timing without modifying inputs."""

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


def srt_facts(path: Path) -> dict:
    text = path.read_text(encoding="utf-8-sig")
    blocks = [block for block in re.split(r"\r?\n\r?\n", text.strip()) if block.strip()]
    timestamps = re.findall(
        r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*"
        r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})",
        text,
    )

    def milliseconds(parts: tuple[str, ...]) -> int:
        h, m, s, ms = map(int, parts)
        return (((h * 60) + m) * 60 + s) * 1000 + ms

    end_ms = milliseconds(timestamps[-1][4:]) if timestamps else None
    return {"path": str(path.resolve()), "cue_count": len(blocks), "last_end_ms": end_ms}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("video", type=Path)
    parser.add_argument("--srt", type=Path)
    args = parser.parse_args()

    if not args.video.is_file():
        parser.error(f"video not found: {args.video}")
    if args.srt and not args.srt.is_file():
        parser.error(f"SRT not found: {args.srt}")
    if not shutil.which("ffprobe"):
        print("ffprobe is required but was not found on PATH", file=sys.stderr)
        return 2

    command = [
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration:stream=index,codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate",
        "-of", "json", str(args.video),
    ]
    result = subprocess.run(command, check=True, capture_output=True, text=True)
    raw = json.loads(result.stdout)
    video_stream = next((s for s in raw.get("streams", []) if s.get("codec_type") == "video"), {})
    width = video_stream.get("width")
    height = video_stream.get("height")
    orientation = None
    if width and height:
        orientation = "horizontal" if width > height else "vertical" if height > width else "square"

    output = {
        "video": {
            "path": str(args.video.resolve()),
            "duration_seconds": float(raw.get("format", {}).get("duration", 0)),
            "width": width,
            "height": height,
            "orientation": orientation,
            "fps": parse_rate(video_stream.get("avg_frame_rate") or video_stream.get("r_frame_rate", "")),
            "codec": video_stream.get("codec_name"),
        },
        "streams": raw.get("streams", []),
        "srt": srt_facts(args.srt) if args.srt else None,
        "note": "Orientation is metadata only. The Skill must still ask the user explicitly.",
    }
    print(json.dumps(output, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

