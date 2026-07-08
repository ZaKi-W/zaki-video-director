#!/usr/bin/env python3
"""Install this repository-owned Skill globally through a safe symlink."""

from __future__ import annotations

import argparse
import os
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--replace", action="store_true", help="replace an existing symlink only")
    args = parser.parse_args()

    source = Path(__file__).resolve().parent.parent
    codex_home = Path(os.environ.get("CODEX_HOME", Path.home() / ".codex")).expanduser()
    destination = codex_home / "skills" / source.name
    destination.parent.mkdir(parents=True, exist_ok=True)

    if destination.is_symlink():
        if destination.resolve() == source:
            print(f"already installed: {destination} -> {source}")
            return 0
        if not args.replace:
            parser.error(f"different symlink exists: {destination}; rerun with --replace")
        destination.unlink()
    elif destination.exists():
        parser.error(f"refusing to replace non-symlink path: {destination}")

    destination.symlink_to(source, target_is_directory=True)
    print(f"installed: {destination} -> {source}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

