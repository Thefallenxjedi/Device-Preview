#!/usr/bin/env python3
"""
Build a Chrome Web Store–ready ZIP from ./extension.

Critical: archive entries are relative to the extension folder, so
manifest.json is at the ZIP root (not Mobile_preview/ or extension/).

Usage:
  python3 scripts/pack_extension.py
  npm run pack:extension
"""

from __future__ import annotations

import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXT = ROOT / "extension"
OUT_DIR = ROOT / "dist"
# Chrome Web Store filename the user keeps uploading — must contain
# manifest.json at the ZIP root, not a nested Mobile_preview/ folder.
OUT = OUT_DIR / "Mobile_preview.zip"
ALIASES = [
    OUT_DIR / "device-preview-extension.zip",
    Path.home() / "Desktop" / "Mobile_preview.zip",
    Path.home() / "Downloads" / "Mobile_preview.zip",
]

SKIP_NAMES = {".DS_Store", "README.md", "playstore-icon.png"}
SKIP_DIRS = {"__MACOSX", ".git"}


def fail(message: str) -> None:
    print(f"ERROR: {message}", file=sys.stderr)
    sys.exit(1)


def collect_files() -> list[tuple[Path, str]]:
    if not EXT.is_dir():
        fail(f"extension folder not found: {EXT}")

    manifest_path = EXT / "manifest.json"
    if not manifest_path.is_file():
        fail(f"missing {manifest_path}")

    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        fail(f"manifest.json is not valid JSON: {exc}")

    if manifest.get("manifest_version") != 3:
        fail("manifest_version must be 3")

    files: list[tuple[Path, str]] = []
    for path in sorted(EXT.rglob("*")):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if not path.is_file():
            continue
        if path.name in SKIP_NAMES:
            continue
        arcname = path.relative_to(EXT).as_posix()
        if arcname.startswith("../") or arcname.startswith("/"):
            fail(f"refusing unsafe archive path: {arcname}")
        files.append((path, arcname))

    if not any(arc == "manifest.json" for _, arc in files):
        fail("manifest.json would not be included at zip root")

    return files


def write_zip(files: list[tuple[Path, str]]) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if OUT.exists():
        OUT.unlink()

    # ZIP_DEFLATED, no extra macOS attrs — Chrome Web Store is picky
    with zipfile.ZipFile(OUT, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for path, arcname in files:
            # ZipInfo without external_attr quirks from ZipInfo.from_file on some hosts
            info = zipfile.ZipInfo(filename=arcname)
            info.compress_type = zipfile.ZIP_DEFLATED
            data = path.read_bytes()
            zf.writestr(info, data)


def verify_zip() -> dict:
    with zipfile.ZipFile(OUT) as zf:
        names = zf.namelist()

        if "manifest.json" not in names:
            fail("verification failed: manifest.json is not at the zip root")

        nested = [
            n
            for n in names
            if n.endswith("manifest.json") and n != "manifest.json"
        ]
        if nested:
            fail(f"verification failed: nested manifest paths {nested}")

        bad_prefixes = (
            "extension/",
            "Mobile_preview/",
            "src/",
            "node_modules/",
        )
        bad = [n for n in names if n.startswith(bad_prefixes)]
        if bad:
            fail(f"verification failed: project paths inside zip {bad[:5]}")

        # No accidental parent folder wrapping every entry
        if all("/" in n or n.endswith("/") for n in names if n):
            # still ok if files live in icons/ etc., as long as root files exist
            pass
        root_files = [n for n in names if "/" not in n.rstrip("/")]
        if "manifest.json" not in root_files:
            fail("verification failed: manifest.json is not a root entry")

        manifest = json.loads(zf.read("manifest.json").decode("utf-8"))
        return {"names": names, "manifest": manifest}


def copy_aliases() -> list[Path]:
    written: list[Path] = []
    data = OUT.read_bytes()
    for dest in ALIASES:
        try:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            written.append(dest)
        except OSError as exc:
            print(f"Note: could not write {dest}: {exc}")
    return written


def main() -> None:
    files = collect_files()
    write_zip(files)
    result = verify_zip()
    aliases = copy_aliases()
    manifest = result["manifest"]

    print(f"Packaged: {manifest.get('name')} v{manifest.get('version')}")
    print(f"Files:    {len(result['names'])}")
    print(f"Output:   {OUT}")
    for path in aliases:
        print(f"Copied:   {path}")
    print()
    print("ZIP root (sample):")
    for name in sorted(result["names"])[:12]:
        print(f"  {name}")
    if len(result["names"]) > 12:
        print(f"  … +{len(result['names']) - 12} more")
    print()
    print("Upload Desktop/Mobile_preview.zip — it already has manifest.json at the root.")
    print("Do not right-click the project folder and choose Compress.")


if __name__ == "__main__":
    main()
