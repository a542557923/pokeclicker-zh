#!/usr/bin/env python3
"""将 translations/json/*.json 打包为同步脚本 translations/dict-bundle.js 并校验语法."""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JSON_DIR = ROOT / "translations" / "json"
OUT = ROOT / "translations" / "dict-bundle.js"


def main():
    bundle = {}
    for p in sorted(JSON_DIR.glob("*.json")):
        data = json.loads(p.read_text("utf-8"))
        bundle[p.stem] = data

    header = "/* 宝可梦点击 (PokéClicker) v0.10.26 同步词库包 - 由 translations/json/*.json 自动合并，消除异步竞态 */\n"
    payload = header + "window.__PCH_DICT__ = " + json.dumps(bundle, ensure_ascii=False, separators=(",", ":")) + ";\n"
    OUT.write_text(payload, "utf-8")

    res = subprocess.run(["node", "--check", str(OUT)], capture_output=True, text=True)
    if res.returncode != 0:
        print(f"ERROR: node --check failed:\n{res.stderr}", file=sys.stderr)
        sys.exit(res.returncode)

    print(f"Wrote {OUT}: {OUT.stat().st_size:,} bytes, modules={list(bundle.keys())}")


if __name__ == "__main__":
    main()
