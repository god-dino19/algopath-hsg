#!/usr/bin/env python3
"""
AlgoPath HSG - Automated Judge Spec Indexer (Read-Only on public/data/cppro/)

Scans ALL 279 exams and 990 problems in public/data/cppro/ and emits lean,
lazy-loadable judge specifications (schemaVersion: 2) under public/data/judge_specs/:
  - public/data/judge_specs/index.json
  - public/data/judge_specs/shards/<0..f>.json (16 MD5-prefix shards)
"""

from __future__ import annotations

import hashlib
import html
import json
import re
import sys
import time
from collections import Counter
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
CPPRO_DIR = ROOT / "public" / "data" / "cppro"
EXAMS_DIR = CPPRO_DIR / "exams"
PROBLEMS_DIR = CPPRO_DIR / "problems"
TAGS_PATH = CPPRO_DIR / "analysis" / "problem_tags.json"
BANK_DIR = ROOT / "judge_bank"
OUT_DIR = ROOT / "public" / "data" / "judge_specs"
SHARDS_DIR = OUT_DIR / "shards"

VALID_ARCHETYPES = (
    "single_vars",
    "t_testcases",
    "array_1d",
    "two_arrays",
    "matrix_2d",
    "string_ops",
    "range_queries",
    "graph_unweighted",
    "graph_weighted",
    "tree",
    "intervals_pairs",
    "knapsack_dp",
    "geometry_points",
    "custom_template",
)


def _norm_sample(text: str) -> str:
    lines = [ln.rstrip(" \t") for ln in text.replace("\r\n", "\n").replace("\r", "\n").split("\n")]
    while lines and lines[0].strip() == "":
        lines.pop(0)
    while lines and lines[-1].strip() == "":
        lines.pop()
    return ("\n".join(lines) + "\n") if lines else ""


def _preprocess_md(raw: str) -> str:
    s = (raw or "").replace("\r\n", "\n").replace("\r", "\n")
    # Convert HTML <pre><code>...</code></pre> into fenced blocks
    s = re.sub(
        r"<pre[^>]*>\s*<code[^>]*>([\s\S]*?)</code>\s*</pre>",
        lambda m: f"\n```text\n{html.unescape(m.group(1)).strip()}\n```\n",
        s,
        flags=re.I,
    )
    # Convert <br> inside tables/prose to newline marker
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    return s


def _strip_tags_inline(s: str) -> str:
    s = re.sub(r"<[^>]+>", " ", s)
    return html.unescape(s)


def _parse_num_literal(raw: str) -> int | None:
    s = (raw or "").strip().lower()
    s = s.replace("\\,", "").replace(",", "").replace("_", "").replace(" ", "")
    s = s.replace("\\cdot", "*").replace("\\times", "*").replace("×", "*")
    s = re.sub(r"\{(\d+)\}", r"\1", s)
    m = re.match(r"^(\d+(?:\.\d+)?)\*?10\^(\d+)$", s)
    if m:
        exp = int(m.group(2))
        if exp > 18:
            return 10**18
        return int(round(float(m.group(1)) * (10**exp)))
    m2 = re.match(r"^10\^(\d+)$", s)
    if m2:
        exp = int(m2.group(1))
        return 10**min(exp, 18)
    m3 = re.match(r"^2\^(\d+)$", s)
    if m3:
        exp = int(m3.group(1))
        return 2**min(exp, 60)
    m4 = re.match(r"^(\d+)$", s)
    if m4:
        return int(m4.group(1))
    return None


def extract_io_mode(md: str) -> tuple[str, str | None, str | None]:
    # Strip markdown images and URLs so filenames aren't mistaken
    clean = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", md)
    clean = re.sub(r"https?://\S+", " ", clean)
    inp_hits = re.findall(r"\b([A-Za-z0-9_]{2,24})\.(inp|INP|in)\b", clean)
    out_hits = re.findall(r"\b([A-Za-z0-9_]{2,24})\.(out|OUT|ans|ANS)\b", clean)

    if inp_hits and out_hits:
        out_map = {base.lower(): f"{base}.{ext}" for base, ext in out_hits}
        for base, ext in inp_hits:
            if base.lower() in out_map:
                return "freopen", f"{base}.{ext}", out_map[base.lower()]
        # Fallback: take first inp & out if both look like problem files
        b0, e0 = inp_hits[0]
        b1, e1 = out_hits[0]
        if b0.lower() != "sample" and b1.lower() != "sample":
            return "freopen", f"{b0}.{e0}", f"{b1}.{e1}"

    return "stdio", None, None


def extract_limits(md: str) -> tuple[int, int]:
    tl_ms = 1000
    mem_mb = 256
    plain = _strip_tags_inline(md).lower()
    mt = re.search(r"(?:giới hạn thời gian|time\s*limit)[^\d]{0,20}(\d+(?:\.\d+)?)\s*(ms|giây|sec|s)\b", plain)
    if mt:
        val = float(mt.group(1))
        unit = mt.group(2)
        tl_ms = int(round(val if unit == "ms" else val * 1000))
        tl_ms = max(200, min(10000, tl_ms))
    mm = re.search(r"(?:giới hạn bộ nhớ|memory\s*limit)[^\d]{0,20}(\d+)\s*mb\b", plain)
    if mm:
        mem_mb = max(32, min(2048, int(mm.group(1))))
    return tl_ms, mem_mb


def _extract_indented_block(text_after: str) -> str:
    lines = text_after.split("\n")
    started = False
    buf: list[str] = []
    for ln in lines:
        if not started:
            if ln.strip() == "":
                continue
            if ln.startswith("    ") or ln.startswith("\t"):
                started = True
                buf.append(ln[4:] if ln.startswith("    ") else ln[1:])
            else:
                break
        else:
            if ln.startswith("    ") or ln.startswith("\t"):
                buf.append(ln[4:] if ln.startswith("    ") else ln[1:])
            elif ln.strip() == "":
                buf.append("")
            else:
                break
    return _norm_sample("\n".join(buf))


def extract_samples(md: str) -> list[dict[str, str]]:
    samples: list[dict[str, str]] = []

    # Strategy A: Labeled heading blocks followed by fenced code block (``` or ~~~)
    label_rx = re.compile(
        r"(?:^|\n)[#*\s_]*(?:"
        r"(?P<inp>(?:sample\s*input|ví\s*dụ\s*input|đầu\s*vào\s*mẫu|dữ\s*liệu\s*vào(?:\s*mẫu)?|input|[A-Za-z0-9_]{2,20}\.inp)(?:\s*\d+)?)"
        r"|"
        r"(?P<out>(?:sample\s*output|ví\s*dụ\s*output|đầu\s*ra\s*mẫu|dữ\s*liệu\s*ra(?:\s*mẫu)?|kết\s*quả(?:\s*ra)?|output|[A-Za-z0-9_]{2,20}\.out)(?:\s*\d+)?)"
        r")[*:\s_]*\n+\s*(?P<fence>`{3,}|~{3,})[^\n]*\n(?P<body>[\s\S]*?)(?P=fence)",
        re.I,
    )
    events: list[tuple[str, str]] = []
    for m in label_rx.finditer(md):
        kind = "in" if m.group("inp") else "out"
        body = _norm_sample(m.group("body"))
        if body:
            events.append((kind, body))

    # Pair in->out sequentially
    i = 0
    while i < len(events) - 1:
        if events[i][0] == "in" and events[i + 1][0] == "out":
            samples.append({"input": events[i][1], "expected": events[i + 1][1], "source": "fenced_heading"})
            i += 2
        else:
            i += 1

    # Strategy A2: 4-space indented Sample Input / Sample Output (e.g. tht_miennam_2026_matran)
    if not samples:
        in_matches = list(re.finditer(r"(?:^|\n)#+\s*Sample\s*Input[^\n]*\n", md, re.I))
        out_matches = list(re.finditer(r"(?:^|\n)#+\s*Sample\s*Output[^\n]*\n", md, re.I))
        for im, om in zip(in_matches, out_matches):
            inp = _extract_indented_block(md[im.end() :])
            out = _extract_indented_block(md[om.end() :])
            if inp and out:
                samples.append({"input": inp, "expected": out, "source": "indented_heading"})

    # Strategy B: Markdown pipe table with Input/Output header
    if not samples:
        tbl_rx = re.compile(
            r"\|\s*([^|\n]*(?:input|\.inp|dữ\s*liệu)[^|\n]*)\|\s*([^|\n]*(?:output|\.out|kết\s*quả)[^|\n]*)\|\s*\n"
            r"\|[\s:-]+\|[\s:-]+\|\s*\n"
            r"((?:\|[^\n]*\|\s*\n?)+)",
            re.I,
        )
        for tm in tbl_rx.finditer(md):
            for row in tm.group(3).strip().split("\n"):
                parts = [p.strip() for p in row.strip().strip("|").split("|")]
                if len(parts) >= 2:
                    inp = _norm_sample(_strip_tags_inline(parts[0]))
                    out = _norm_sample(_strip_tags_inline(parts[1]))
                    if inp and out:
                        samples.append({"input": inp, "expected": out, "source": "pipe_table"})

    # Strategy C: Fallback consecutive paired fences under ## Ví dụ / ## Sample
    if not samples:
        sec_m = re.search(r"(?:^|\n)#+\s*(?:ví\s*dụ|sample)[^\n]*\n([\s\S]*)", md, re.I)
        if sec_m:
            fences = re.findall(r"(`{3,}|~{3,})[^\n]*\n([\s\S]*?)\1", sec_m.group(1))
            if len(fences) >= 2:
                for k in range(0, len(fences) - 1, 2):
                    inp = _norm_sample(fences[k][1])
                    out = _norm_sample(fences[k + 1][1])
                    if inp and out:
                        samples.append({"input": inp, "expected": out, "source": "paired_fences"})

    return samples[:10]


def extract_constraints(md: str) -> dict[str, Any]:
    norm = _strip_tags_inline(md).replace("~", " ").replace("$", " ")
    norm = re.sub(r"\\leqslant|\\leq|\\le|≤", "<=", norm)
    norm = re.sub(r"\\geqslant|\\geq|\\ge|≥", ">=", norm)
    norm = re.sub(r"\\times|\\cdot|×", "*", norm)
    norm = re.sub(r"10\s*\^\s*\{\s*(\d+)\s*\}", r"10^\1", norm)

    def max_bound_for(var_pattern: str) -> int | None:
        best: int | None = None
        rx = re.compile(
            rf"(?:^|[^A-Za-z_])(?:{var_pattern})\s*(?:<=|<)\s*((?:\d+(?:\.\d+)?\s*\*\s*)?10\^\d+|2\^\d+|\d[\d,\\_\s]{{0,14}})",
            re.I,
        )
        for m in rx.finditer(norm):
            val = _parse_num_literal(m.group(1))
            if val is not None and 1 <= val <= 10**18:
                if best is None or val > best:
                    best = val
        return best

    n_val = max_bound_for(r"n")
    m_val = max_bound_for(r"m")
    q_val = max_bound_for(r"q")
    t_val = max_bound_for(r"t")
    k_val = max_bound_for(r"k")
    max_v = max_bound_for(r"\|?\s*(?:a_?i|a_?\{i\}|a\[i\]|w_?i|c_?i|v_?i|x_?i|y_?i)\s*\|?")

    # Skip bogus T bound when statement doesn't mention multi-test
    low = norm.lower()
    if t_val is not None and not re.search(r"bộ\s*test|test\s*case|bộ\s*dữ\s*liệu|đa\s*test", low):
        t_val = None

    has_negative = bool(re.search(r"-\s*10\^|số\s*nguyên\s*âm|\|\s*a_?i\s*\|", low))
    has_zero = bool(re.search(r"\b0\s*<=|không\s*âm", low))
    subtask_weights = [int(x) for x in re.findall(r"(\d{1,2})\s*\\?%\s*(?:số\s*(?:điểm|test)|điểm|test)", low)]
    if not subtask_weights:
        subtask_weights = [int(x) for x in re.findall(r"subtask\s*\d+\s*\(\s*(\d{1,2})\s*\\?%", low)]

    return {
        "N": n_val,
        "M": m_val,
        "Q": q_val,
        "T": t_val,
        "K": k_val,
        "maxV": max_v,
        "hasNegative": has_negative,
        "hasZero": has_zero,
        "subtaskWeights": subtask_weights[:10],
    }


def classify_archetype(
    md: str,
    tag_info: dict[str, Any] | None,
    constraints: dict[str, Any],
    samples: list[dict[str, str]],
) -> str:
    low = _strip_tags_inline(md).lower()
    primary = (tag_info or {}).get("p") or ""

    if primary == "tree_lca_tour" or primary == "dp_tree":
        return "tree"
    if primary == "graph_shortest_path":
        return "graph_weighted"
    if primary in ("graph_traversal", "graph_topo_dag", "graph_mst", "graph_tarjan_scc", "graph_euler_flow", "ds_dsu"):
        if re.search(r"trọng\s*số|w_?i|chi\s*phí\s*cạnh", low):
            return "graph_weighted"
        return "graph_unweighted"
    if primary == "geometry":
        return "geometry_points"
    if primary == "dp_knapsack":
        return "knapsack_dp"
    if primary in ("ds_segtree_sparse", "ds_bit_compress"):
        return "range_queries"
    if primary in ("string_adv",):
        return "string_ops"
    if primary == "greedy_sort_interval" and re.search(r"l_?i.*r_?i|không\s*giao\s*nhau|phòng\s*họp|khoảng", low):
        return "intervals_pairs"
    if primary == "dp_grid_interval_matrix":
        return "matrix_2d"
    if primary == "counting_basic_str" and re.search(r"xâu|chuỗi|ký\s*tự|kí\s*tự|palindrome", low):
        return "string_ops"

    # Constraint & sample-shape signals
    if constraints.get("T") and constraints["T"] >= 2:
        return "t_testcases"
    if constraints.get("Q") and constraints.get("N"):
        return "range_queries"
    if re.search(r"cây\s+(?:gồm|có)\s+[\$~]?n|n\s*-\s*1\s*cạnh", low):
        return "tree"
    if re.search(r"ma\s*trận|bảng\s*ô\s*vuông|mê\s*cung|lưới", low):
        return "matrix_2d"
    if re.search(r"hai\s*dãy|mảng\s*a.*mảng\s*b", low):
        return "two_arrays"
    if primary in ("nt_prime_sieve", "nt_div_gcd", "nt_mod_pow") and (not constraints.get("N") or constraints["N"] <= 10**18):
        if samples:
            first_line = samples[0]["input"].split("\n")[0].strip().split()
            if len(first_line) <= 3 and len(samples[0]["input"].strip().split("\n")) == 1:
                return "single_vars"
    if samples:
        lines = [ln.strip() for ln in samples[0]["input"].strip().split("\n") if ln.strip()]
        if len(lines) == 1 and len(lines[0].split()) <= 3 and all(re.match(r"^-?\d+$", tok) for tok in lines[0].split()):
            return "single_vars"
        if len(lines) >= 2 and re.match(r"^[A-Za-z0-9#.*()]+$", lines[0]) and not lines[0].isdigit():
            return "string_ops"
        if len(lines) == 2 and re.match(r"^\d+$", lines[0]) and len(lines[1].split()) >= 2:
            return "array_1d"
        if len(lines) == 3 and re.match(r"^\d+\s+\d+$", lines[0]):
            return "two_arrays"

    if primary in ("prefix_diff", "two_pointers", "binary_search_basic", "binary_search_answer", "dp_basic", "dp_lis_lcs_str", "ds_mono_stack_deque", "ds_heap_set"):
        return "array_1d"

    return "custom_template"


def classify_checker_mode(md: str, samples: list[dict[str, str]]) -> tuple[str, float | None]:
    low = _strip_tags_inline(md).lower()
    if re.search(r"in\s*ra\s*một\s*(?:phương\s*án|cách|cấu\s*hình|dãy)|đáp\s*án\s*bất\s*kỳ|bất\s*kì\s*(?:cách|tổng|phương\s*án)|nhiều\s*đáp\s*án|chỉ\s*ra\s*một", low):
        return "custom_note", None

    # Float check
    if re.search(r"chữ\s*số\s*thập\s*phân|sai\s*số|làm\s*tròn\s*đến|phần\s*thập\s*phân", low):
        m_eps = re.search(r"10\s*\^\s*\{?\s*-\s*(\d+)\s*\}?", low)
        if m_eps:
            k = min(12, max(1, int(m_eps.group(1))))
            return "float", float(10 ** (-k))
        return "float", 1e-6

    if samples:
        all_tokens = []
        for s in samples:
            toks = s["expected"].strip().split()
            all_tokens.extend(toks)
        if all_tokens and all(t.upper() in ("YES", "NO", "CO", "CÓ", "KHONG", "KHÔNG") for t in all_tokens):
            return "yesno", None

    return "token", None


def compute_confidence(samples: list[dict[str, str]], constraints: dict[str, Any], io_mode: str, checker_mode: str, md_len: int) -> str:
    if not samples or md_len < 150:
        return "low"
    if checker_mode != "custom_note" and (constraints.get("N") or constraints.get("maxV") or io_mode == "freopen"):
        return "high"
    return "medium"


def main() -> int:
    tags: dict[str, Any] = {}
    if TAGS_PATH.exists():
        tags = json.loads(TAGS_PATH.read_text(encoding="utf-8"))

    bank_ids: set[str] = set()
    if BANK_DIR.exists():
        for d in sorted(BANK_DIR.iterdir()):
            if d.is_dir() and (d / "meta.json").exists():
                bank_ids.add(d.name)

    # Scan exam catalog to detect missing slugs (read-only)
    catalog_path = CPPRO_DIR / "catalog.json"
    missing_slugs: list[str] = []
    seen_missing: set[str] = set()
    if catalog_path.exists():
        for ef in sorted(EXAMS_DIR.glob("*.json")):
            arr = json.loads(ef.read_text(encoding="utf-8"))
            if isinstance(arr, list):
                for item in arr:
                    slug = item.get("public_slug") or item.get("slug") or item.get("problem_code") or ""
                    if slug and not (PROBLEMS_DIR / f"{slug}.json").exists() and slug not in seen_missing:
                        seen_missing.add(slug)
                        missing_slugs.append(slug)

    SHARDS_DIR.mkdir(parents=True, exist_ok=True)
    shards: dict[str, dict[str, Any]] = {f"{i:x}": {} for i in range(16)}
    index_problems: dict[str, dict[str, Any]] = {}

    io_cnt = Counter()
    arch_cnt = Counter()
    chk_cnt = Counter()
    conf_cnt = Counter()
    with_samples = 0
    total = 0

    for pf in sorted(PROBLEMS_DIR.glob("*.json")):
        total += 1
        prob = json.loads(pf.read_text(encoding="utf-8"))
        pid = prob.get("slug") or pf.stem
        raw_md = str(prob.get("statement_md") or "")
        md = _preprocess_md(raw_md)

        io_mode, inp_file, out_file = extract_io_mode(md)
        tl_ms, mem_mb = extract_limits(md)
        samples = extract_samples(md)
        constraints = extract_constraints(md)
        arch = classify_archetype(md, tags.get(pid), constraints, samples)
        checker_mode, float_eps = classify_checker_mode(md, samples)
        conf = compute_confidence(samples, constraints, io_mode, checker_mode, len(raw_md))
        in_bank = pid in bank_ids

        if samples:
            with_samples += 1
        io_cnt[io_mode] += 1
        arch_cnt[arch] += 1
        chk_cnt[checker_mode] += 1
        conf_cnt[conf] += 1

        shard_key = hashlib.md5(pid.encode("utf-8")).hexdigest()[0]
        spec: dict[str, Any] = {
            "schemaVersion": 2,
            "problemId": pid,
            "title": prob.get("title") or pid,
            "ioMode": io_mode,
            "inputFile": inp_file,
            "outputFile": out_file,
            "timeLimitMs": tl_ms,
            "memoryLimitMb": mem_mb,
            "samples": samples,
            "constraints": constraints,
            "archetype": arch,
            "checkerMode": checker_mode,
            "parseConfidence": conf,
            "inBank": in_bank,
        }
        if float_eps is not None:
            spec["floatEps"] = float_eps

        shards[shard_key][pid] = spec
        index_problems[pid] = {
            "s": shard_key,
            "io": io_mode,
            "inF": inp_file,
            "outF": out_file,
            "sc": len(samples),
            "arch": arch,
            "chk": checker_mode,
            "conf": conf,
            "bank": 1 if in_bank else 0,
        }

    for k, data in shards.items():
        (SHARDS_DIR / f"{k}.json").write_text(
            json.dumps(data, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )

    stats = {
        "totalScanned": total,
        "missingSlugs": missing_slugs,
        "withSamples": with_samples,
        "samplePct": round(with_samples * 100.0 / max(1, total), 2),
        "bankCount": len(bank_ids),
        "byIoMode": dict(io_cnt),
        "byArchetype": dict(arch_cnt.most_common()),
        "byCheckerMode": dict(chk_cnt.most_common()),
        "byConfidence": dict(conf_cnt),
    }

    index_payload = {
        "schemaVersion": 2,
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "stats": stats,
        "bankIds": sorted(bank_ids),
        "problems": index_problems,
    }
    (OUT_DIR / "index.json").write_text(
        json.dumps(index_payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    print(f"[build_judge_specs] Scanned {total} problems (missing refs: {missing_slugs})")
    print(f"[build_judge_specs] With >=1 sample: {with_samples}/{total} ({stats['samplePct']}%) | Verified bank: {len(bank_ids)}")
    print(f"[build_judge_specs] ioMode     : {stats['byIoMode']}")
    print(f"[build_judge_specs] checkerMode: {stats['byCheckerMode']}")
    print(f"[build_judge_specs] confidence : {stats['byConfidence']}")
    print(f"[build_judge_specs] archetypes : {stats['byArchetype']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
