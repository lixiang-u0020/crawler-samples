"""Validate sanitized dataset JSON files in src/data/datasets/.

Checks:
1. Required site & dataset metadata fields (including platform).
2. sampleCount matches len(records).
3. primaryColumns exist in schema.
4. Basic secret/leak guard (Bearer JWT, Cookie header, raw CDN/IP/internal tokens).
"""
from __future__ import annotations

import json
import pathlib
import re
import sys

DATASETS_DIR = pathlib.Path(__file__).resolve().parent.parent / "src" / "data" / "datasets"
ALLOWED_PLATFORMS = {"web", "miniapp", "android", "ios"}
SUSPECT_PATTERNS = [
    (re.compile(r"Bearer\s+eyJ[A-Za-z0-9_\-\.]+"), "Bearer JWT token"),
    (re.compile(r"douyinvod\.com|douyinpic\.com|xhscdn\.com", re.IGNORECASE), "Raw CDN URL"),
    (re.compile(r"sessionid=|web_session=|a1=[0-9a-f]{20,}", re.IGNORECASE), "Cookie credential"),
    (re.compile(r"user_ip=|charge_info|\"security_id\"|\"hkey\"", re.IGNORECASE), "Internal tracking/session field"),
    (re.compile(r"(?<!\d)1[3-9]\d{9}(?!\d)"), "Unmasked CN mobile phone number"),
    (re.compile(r"sanitizationNote", re.IGNORECASE), "Deprecated sanitizationNote field"),
]


def main() -> int:
    files = sorted(DATASETS_DIR.glob("*.json"))
    if not files:
        print("No dataset JSON files found.", file=sys.stderr)
        return 1

    errors: list[str] = []
    grand_tables = 0
    grand_rows = 0
    for path in files:
        text = path.read_text(encoding="utf-8")
        for pat, label in SUSPECT_PATTERNS:
            if pat.search(text):
                errors.append(f"{path.name}: detected disallowed value ({label})")

        data = json.loads(text)
        for key in ("slug", "name", "platform", "category", "datasets"):
            if not data.get(key):
                errors.append(f"{path.name}: missing required top-level field '{key}'")

        if data.get("platform") not in ALLOWED_PLATFORMS:
            errors.append(f"{path.name}: invalid platform '{data.get('platform')}'")

        for ds in data.get("datasets", []):
            recs = ds.get("records", [])
            if ds.get("sampleCount") != len(recs):
                errors.append(
                    f"{path.name}/{ds.get('id')}: sampleCount={ds.get('sampleCount')} != actual {len(recs)}"
                )
            schema_names = {f["name"] for f in ds.get("schema", [])}
            for col in ds.get("primaryColumns", []):
                if col not in schema_names:
                    errors.append(f"{path.name}/{ds.get('id')}: primaryColumn '{col}' missing in schema")

        t_cnt = len(data.get("datasets", []))
        r_cnt = sum(len(d.get("records", [])) for d in data.get("datasets", []))
        grand_tables += t_cnt
        grand_rows += r_cnt
        print(f"[OK] {path.name:20s} [{data.get('platform', '?'):7s}] {t_cnt} tables, {r_cnt:3d} rows")

    if errors:
        for e in errors:
            print(f"[FAIL] {e}", file=sys.stderr)
        return 1
    print(f"All {len(files)} sites ({grand_tables} tables, {grand_rows} sample rows) passed validation.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
