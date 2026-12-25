"""Check that every locale catalog has the same message-key shape as English."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MESSAGES = ROOT / "apps" / "web" / "messages"
SOURCE = MESSAGES / "en.json"


def flatten(value: object, prefix: str = "") -> set[str]:
    if not isinstance(value, dict):
        return {prefix}
    keys: set[str] = set()
    for key, child in value.items():
        path = f"{prefix}.{key}" if prefix else key
        keys.update(flatten(child, path))
    return keys


def main() -> int:
    source_keys = flatten(json.loads(SOURCE.read_text(encoding="utf-8")))
    failures: list[str] = []
    for path in sorted(MESSAGES.glob("*.json")):
        keys = flatten(json.loads(path.read_text(encoding="utf-8")))
        missing = sorted(source_keys - keys)
        extra = sorted(keys - source_keys)
        if missing or extra:
            failures.append(f"{path.name}: missing={missing} extra={extra}")
    if failures:
        print("i18n key check failed")
        print("\\n".join(failures))
        return 1
    print(f"i18n key check passed for {len(list(MESSAGES.glob('*.json')))} locale catalogs")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
