"""Verify packaged file sizes and SHA-256 hashes. Python 3 standard library only."""
from pathlib import Path
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[1]

def main() -> int:
    try:
        manifest = json.loads((ROOT / "MANIFEST.json").read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        print(f"Cannot read MANIFEST.json: {exc}")
        return 2
    failures = 0
    for record in manifest["files"]:
        relative = Path(record["path"])
        path = (ROOT / relative).resolve()
        if relative.is_absolute() or ROOT not in path.parents:
            print(f"INVALID PATH: {record['path']}")
            failures += 1
            continue
        try:
            data = path.read_bytes()
            ok = len(data) == record["bytes"] and hashlib.sha256(data).hexdigest() == record["sha256"]
        except OSError:
            ok = False
        print(f"{'OK' if ok else 'FAIL'}  {record['path']}")
        failures += int(not ok)
    print(f"Checked {len(manifest['files'])} content files; failures: {failures}")
    print("Hashes check integrity, not identity or legal ownership.")
    return 1 if failures else 0

if __name__ == "__main__":
    sys.exit(main())
