#!/usr/bin/env python3
"""PokéClicker-ZH 全仓汉化覆盖率与术语审计门禁.

用法:
  python tools/audit-i18n.py            # 输出摘要与前 30 个待汉化桶
  python tools/audit-i18n.py --dump     # 导出详细未译清单至 tools/i18n-report.json（不自动提交）
  python tools/audit-i18n.py --strict   # 发现错译/禁用词或 HTML/词库硬性异常时返回非零退出码
"""
import argparse
import json
import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_TAGS = {"script", "style", "code", "pre", "noscript", "svg", "path"}
TRANS_ATTRS = {"title", "data-original-title", "data-content", "data-title", "placeholder", "aria-label", "alt"}

BANNED_TERMS = {
    "关东": r"关东",
    "口袋妖怪": r"口袋妖怪",
    "神奇宝贝": r"神奇宝贝",
    "宠物小精灵": r"宠物小精灵",
    "异色": r"异色",
}

# 允许保留的英文短词/符号/品牌/快捷键/链接等白名单（仅用于报告降噪，不掩盖长句漏译）
ALLOWED_EXACT = {
    "OK", "ID", "HP", "EV", "EVs", "XP", "QP", "BP", "DP", "FP", "DT", "Lv", "Lvl.", "Lv.",
    "Max", "Min", "All", "N/A", "URL", "JSON", "CSV", "HTML", "CSS", "API", "Discord", "GitHub",
    "Wiki", "PokéClicker", "PokeClicker", "Reddit", "Twitter", "YouTube", "Patreon", "PayPal",
    "Ctrl", "Shift", "Alt", "Esc", "Tab", "Enter", "Space", "Backspace", "Delete", "RGB", "HEX",
    "PNG", "TXT", "FPS", "BETA", "VIP", "NPC", "RNG", "UTC", "AM", "PM", "EXP", "ATK", "DEF",
    "SP", "ATK/s", "DPS", "MVP", "FAQ", "PP", "TM", "HM", "PR", "Z-Move", "DNA",
    "Alex", "Logan", "Joey", "Charlie", "Bailey", "Kerry", "Riley", "Jamie", "Jessie",
    "Sam", "Blake", "Jasmine", "Leslie", "Parker", "Dakota", "Cameron", "Justice", "Carey", "Aiden", "Kris", "Noel",
    "Jimmy", "Timmy", "Shelly", "Angeline", "Georgia", "Drake",
    "Steve and Alex", "Gemma", "Sharlene", "Jones", "Darwin",
}


class HtmlAuditParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tag_stack = []
        self.bucket_stack = []
        self.texts = []
        self.attrs = []
        self.databind = []
        self.in_ko_tpl = None

    def cur_bucket(self):
        return self.bucket_stack[-1][1] if self.bucket_stack else "page/other"

    def handle_starttag(self, tag, attrs):
        ad = dict(attrs)
        if tag == "script" and ad.get("type") == "text/html":
            self.in_ko_tpl = ad.get("id", "unknown")
            return
        idv = ad.get("id", "")
        cls = ad.get("class", "")
        if tag == "div" and (idv.endswith("Modal") or idv.endswith("modal")):
            self.bucket_stack.append((len(self.tag_stack), f"modal:{idv}"))
        elif tag == "div" and idv and (
            "card" in cls.split()
            or idv in (
                "townView", "battleContainer", "plotListCard", "mapBody", "questDisplayContainer",
                "oakItemsContainer", "battleItemContainer", "pokeballSelector", "pokemonListContainer",
                "breedingDisplay", "left-column", "right-column", "battleFrontierInformation",
                "undergroundDisplay", "shortcutsContainer", "startMenu", "saveSelector",
            )
        ):
            self.bucket_stack.append((len(self.tag_stack), f"section:{idv}"))
        self.tag_stack.append(tag)

        if tag not in SKIP_TAGS:
            b = self.cur_bucket()
            for a, v in attrs:
                if a in TRANS_ATTRS and v:
                    clean = re.sub(r"<[^>]+>", " ", v)
                    if re.search(r"[A-Za-z]{2,}", clean):
                        self.attrs.append((b, a, re.sub(r"\s+", " ", v).strip()))
                if a == "data-bind" and v:
                    self.databind.append((b, v))

    def handle_endtag(self, tag):
        if tag == "script" and self.in_ko_tpl is not None:
            self.in_ko_tpl = None
            return
        while self.tag_stack:
            t = self.tag_stack.pop()
            if self.bucket_stack and self.bucket_stack[-1][0] >= len(self.tag_stack):
                self.bucket_stack.pop()
            if t == tag:
                break

    def handle_data(self, data):
        if self.in_ko_tpl is not None:
            return
        if any(t in SKIP_TAGS for t in self.tag_stack):
            return
        t = re.sub(r"\s+", " ", data).strip()
        if not t or t in ALLOWED_EXACT:
            return
        # 跳过纯 URL / 版本号 / 占位符
        if re.fullmatch(r"https?://\S+", t) or re.fullmatch(r"v\d+\.\d+(\.\d+)?", t):
            return
        if re.search(r"[A-Za-z]{3,}", t):
            self.texts.append((self.cur_bucket(), t))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)


def is_en_prose(text: str) -> bool:
    clean = re.sub(r"\$\{[^}]*\}|<[^>]+>|&[a-zA-Z0-9#]+;|https?://\S+", " ", text)
    if clean.strip() in ALLOWED_EXACT:
        return False
    # 如果包含至少一个 3 字母以上的英文词，且不是纯代码标识符
    return bool(re.search(r"[A-Za-z]{3,}", clean)) and not bool(re.fullmatch(r"[\w./:-]+", clean.strip()))


def flatten(d, prefix=""):
    out = {}
    if isinstance(d, dict):
        for k, v in d.items():
            nk = f"{prefix}.{k}" if prefix else k
            out.update(flatten(v, nk))
    else:
        out[prefix] = d
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dump", action="store_true")
    ap.add_argument("--strict", action="store_true")
    args = ap.parse_args()

    html = (ROOT / "index.html").read_text("utf-8")
    chs = (ROOT / "chs.js").read_text("utf-8")
    script = (ROOT / "scripts/script.min.js").read_text("utf-8")
    mod = (ROOT / "scripts/modules.min.js").read_text("utf-8")

    issues = []

    # 1. HTML 正文、属性、data-bind、模板
    parser = HtmlAuditParser()
    parser.feed(html)

    tpl_matches = re.findall(r'<script[^>]+type="text/html"[^>]+id="([^"]+)"[^>]*>(.*?)</script>', html, flags=re.S)
    tpl_issues = {}
    for tid, body in tpl_matches:
        tp = HtmlAuditParser()
        tp.feed(body)
        txts = [t for _, t in tp.texts if not re.fullmatch(r"https?://\S+", t)]
        attrs = [(a, v) for _, a, v in tp.attrs if is_en_prose(v)]
        if txts or attrs:
            tpl_issues[tid] = {"texts": txts, "attrs": attrs}

    db_en = []
    for b, db in parser.databind:
        for m in re.finditer(
            r"\b(text|html|title|placeholder|'data-content'|\"data-content\"|'data-original-title'|\"data-original-title\"|'data-title'|\"data-title\"|label)\s*:\s*([`'\"])((?:\\.|(?!\2).)*?)\2",
            db,
        ):
            val = m.group(3)
            if is_en_prose(val):
                # 排除已含中文且仅含少量标识符/模板变量的短串
                val_no_expr = re.sub(r"\$\{[^}]*\}|<[^>]+>|&[a-zA-Z0-9#]+;", "", val)
                if re.search(r"[A-Za-z]{3,}", val_no_expr):
                    db_en.append({"bucket": b, "kind": m.group(1), "val": re.sub(r"\s+", " ", val).strip()})

    attr_en = [
        {"bucket": b, "attr": a, "val": v}
        for b, a, v in parser.attrs
        if not (a == "placeholder" and re.search(r"[\u4e00-\u9fff]", v))
        and not (a == "alt" and not re.search(r"[A-Za-z]{3,}", v))
    ]

    # 2. chs.js 错译、混译与禁用词
    m_cn = re.search(r"var cnItems\s*=\s*\{(.*?)\n\};?", chs, flags=re.S)
    cn_pairs = re.findall(r'^\s*"((?:[^"\\]|\\.)*)"\s*:\s*"((?:[^"\\]|\\.)*)"', m_cn.group(1) if m_cn else "", flags=re.M)
    chs_bad = []
    chs_mixed = []
    for k, v in cn_pairs:
        if "Cheri" in k and "Rawst" in v:
            chs_bad.append({"type": "wrong_berry", "key": k, "val": v})
        for name, pat in BANNED_TERMS.items():
            if re.search(pat, v):
                chs_bad.append({"type": f"banned:{name}", "key": k, "val": v})
        v_clean = re.sub(r"<[^>]+>|&[a-z]+;|\{[^}]*\}|https?://\S+", " ", v)
        if re.search(r"[A-Za-z]{4,}", v_clean):
            chs_mixed.append({"key": k, "val": v})

    # 3. locales/zh-Hans 检查
    locale_stats = {}
    en_dir = ROOT / "locales/en"
    zh_dir = ROOT / "locales/zh-Hans"
    for f in sorted(en_dir.glob("*.json")):
        en_d = flatten(json.loads(f.read_text("utf-8")))
        zh_d = flatten(json.loads((zh_dir / f.name).read_text("utf-8")))
        missing = [k for k in en_d if k not in zh_d]
        empty = [k for k, v in zh_d.items() if not str(v).strip() and not (f.name == "pokemon.json" and k == "alt.mega-sep")]
        bad = []
        for k, v in zh_d.items():
            sv = str(v)
            for name, pat in BANNED_TERMS.items():
                if re.search(pat, sv):
                    bad.append((name, k, sv))
        locale_stats[f.name] = {"en": len(en_d), "zh": len(zh_d), "missing": len(missing), "empty": len(empty), "banned": len(bad)}
        if f.name != "questlines.json" and (missing or empty or bad):
            issues.append(f"locales/{f.name}: missing={len(missing)}, empty={len(empty)}, banned={len(bad)}")

    # 4. translations/json 检查
    dict_stats = {}
    for f in sorted((ROOT / "translations/json").glob("*.json")):
        raw = f.read_text("utf-8")
        data = json.loads(raw)
        flat = flatten(data)
        empty = [k for k, v in flat.items() if not str(v).strip()]
        same = [k for k, v in flat.items() if isinstance(v, str) and v.strip() == k.split(".")[-1].strip() and re.search(r"[A-Za-z]{3,}", v)]
        banned = {name: len(re.findall(pat, raw)) for name, pat in BANNED_TERMS.items() if re.search(pat, raw)}
        dict_stats[f.name] = {"entries": len(flat), "empty": len(empty), "same_as_key": len(same), "banned": banned}
        if empty or banned:
            issues.append(f"translations/json/{f.name}: empty={len(empty)}, banned={banned}")

    # 5. JS 子系统数量
    req_count = len(re.findall(r"class \w+Requirement extends", mod)) + len(re.findall(r"class \w+Requirement extends", script))
    tc_count = len(re.findall(r"class \w+ extends TownContent", script))
    notif_count = len(re.findall(r"Notifier\.(?:notify|confirm|prompt)\(\{", script))
    quest_cls_count = len(re.findall(r"class \w+Quest\w* extends \w+", script))

    # 6. index.html 禁用词检查
    html_banned = {name: len(re.findall(pat, html)) for name, pat in BANNED_TERMS.items() if re.search(pat, html)}
    if html_banned:
        issues.append(f"index.html banned terms: {html_banned}")
    if chs_bad:
        issues.append(f"chs.js bad/banned entries: {len(chs_bad)}")

    bc = Counter(b for b, _ in parser.texts)
    ac = Counter(x["attr"] for x in attr_en)

    print("=== POKÉCLICKER-ZH I18N AUDIT ===")
    print(f"HTML text nodes (>=3 EN letters, excl. whitelist/code): {len(parser.texts)} total, {len(set(t for _, t in parser.texts))} unique")
    print(f"HTML attrs with EN: {len(attr_en)} {dict(ac)}")
    print(f"HTML data-bind EN literals: {len(db_en)}")
    print(f"Knockout templates with EN: {len(tpl_issues)} / {len(tpl_matches)}")
    print(f"chs.js: cnItems={len(cn_pairs)}, bad/banned={len(chs_bad)}, mixed_4+alpha={len(chs_mixed)}")
    print(f"HTML banned terms: {html_banned}")
    print(f"JS inventory: Requirements={req_count}, TownContent={tc_count}, Notifier={notif_count}, QuestClasses={quest_cls_count}")
    print("\nTop 25 HTML buckets:")
    for b, c in bc.most_common(25):
        samps = list(dict.fromkeys(t[:48] for bb, t in parser.texts if bb == b))[:2]
        print(f"  {c:3d}  {b:36s} | {samps}")
    print("\nLocales:")
    for k, v in locale_stats.items():
        print(f"  {k:18s}: {v}")
    print("\nTranslations JSON:")
    for k, v in dict_stats.items():
        print(f"  {k:22s}: {v}")

    if args.dump:
        report = {
            "html_text_total": len(parser.texts),
            "html_text_unique": len(set(t for _, t in parser.texts)),
            "html_buckets": dict(bc.most_common()),
            "html_texts_by_bucket": {
                b: list(dict.fromkeys(t for bb, t in parser.texts if bb == b))
                for b, _ in bc.most_common()
            },
            "html_attrs": attr_en,
            "html_databind": db_en,
            "ko_templates": tpl_issues,
            "chs_bad": chs_bad,
            "chs_mixed": chs_mixed,
            "locales": locale_stats,
            "dicts": dict_stats,
        }
        out = ROOT / "tools/i18n-report.json"
        out.write_text(json.dumps(report, ensure_ascii=False, indent=2), "utf-8")
        print(f"\nDumped detailed report to {out}")

    if args.strict and issues:
        print("\nSTRICT AUDIT FAILED:")
        for it in issues:
            print("  -", it)
        sys.exit(1)
    print("\nAUDIT OK" if not issues else f"\nAUDIT FOUND {len(issues)} ISSUE GROUP(S)")


if __name__ == "__main__":
    main()
