#!/usr/bin/env python3
"""
AlgoPath HSG - Add / Scaffold & Verify a Local or Bank Problem Pack.

Usage:
  python tools/add_bank_problem.py <problemId>
  python tools/add_bank_problem.py <problemId> --gen my_gen.cpp --brute my_brute.cpp --verify
  python tools/add_bank_problem.py <problemId> --gen g.cpp --brute b.cpp --to-bank --verify
"""

from __future__ import annotations

import argparse
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPECS_DIR = ROOT / "public" / "data" / "judge_specs"
INDEX_PATH = SPECS_DIR / "index.json"
SHARDS_DIR = SPECS_DIR / "shards"
TEMPLATES_DIR = ROOT / "tools" / "gen_templates"
BANK_DIR = ROOT / "judge_bank"
DATA_DIR = Path(os.environ.get("ALGOPATH_DATA_DIR", r"C:\CP_Data"))


def find_gpp() -> str:
    for cand in (r"C:\mingw64\bin\g++.exe", shutil.which("g++") or ""):
        if cand and Path(cand).is_file():
            return str(Path(cand).resolve())
    raise RuntimeError("Không tìm thấy g++ (cần C:\\mingw64\\bin\\g++.exe hoặc g++ trong PATH).")


def gpp_env(gpp_path: str) -> dict[str, str]:
    env = os.environ.copy()
    bin_dir = str(Path(gpp_path).parent)
    parts = [p for p in env.get("PATH", "").split(os.pathsep) if p]
    if not any(p.rstrip("\\/").lower() == bin_dir.lower() for p in parts):
        env["PATH"] = f"{bin_dir}{os.pathsep}{env.get('PATH', '')}"
    return env


def load_spec(pid: str) -> dict:
    if not INDEX_PATH.exists():
        raise FileNotFoundError(f"Thiếu {INDEX_PATH}. Hãy chạy: python tools/build_judge_specs.py")
    idx = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    info = idx.get("problems", {}).get(pid)
    if not info:
        raise KeyError(f"Không tìm thấy bài '{pid}' trong judge_specs/index.json")
    shard = json.loads((SHARDS_DIR / f"{info['s']}.json").read_text(encoding="utf-8"))
    return shard[pid]


def norm_lines(s: str) -> list[str]:
    lines = [ln.rstrip(" \t") for ln in s.replace("\r\n", "\n").split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    return lines


def mutate_output(expected: str) -> str:
    stripped = expected.strip()
    if not stripped:
        return "WRONG_OUTPUT\n"
    toks = stripped.split()
    try:
        toks[0] = str(int(toks[0]) + 1)
        return " ".join(toks) + "\n"
    except ValueError:
        return toks[0] + "_BAD\n"


def verify_pack(pack_dir: Path, spec: dict) -> None:
    gpp = find_gpp()
    env = gpp_env(gpp)
    samples = spec.get("samples", [])
    has_checker = (pack_dir / "checker.cpp").exists()

    with tempfile.TemporaryDirectory(prefix=f"add_verify_{pack_dir.name}_", ignore_cleanup_errors=True) as tmp:
        wd = Path(tmp)
        gen_exe = wd / "gen.exe"
        brute_exe = wd / "brute.exe"
        chk_exe = wd / "checker.exe"

        def compile_one(src: Path, out: Path) -> None:
            r = subprocess.run(
                [gpp, "-std=c++17", "-O2", "-s", "-I", str(TEMPLATES_DIR), str(src), "-o", str(out)],
                capture_output=True, text=True, timeout=30, env=env, encoding="utf-8", errors="replace",
            )
            if r.returncode != 0 or not out.exists():
                raise RuntimeError(f"Biên dịch lỗi ({src.name}):\n{r.stderr[:800]}")

        compile_one(pack_dir / "gen.cpp", gen_exe)
        compile_one(pack_dir / "brute.cpp", brute_exe)
        if has_checker:
            compile_one(pack_dir / "checker.cpp", chk_exe)

        for si, sp in enumerate(samples, start=1):
            r = subprocess.run(
                [str(brute_exe)], input=sp["input"].encode("utf-8"),
                capture_output=True, timeout=10, env=env,
            )
            if r.returncode != 0:
                raise RuntimeError(f"brute RTE ở sample #{si} (rc={r.returncode})")
            act = r.stdout.decode("utf-8", errors="replace")
            exp = sp["expected"]
            if has_checker:
                fi, fo, fr = wd / "si.txt", wd / "so.txt", wd / "sr.txt"
                fi.write_text(sp["input"], encoding="utf-8")
                fo.write_text(act, encoding="utf-8")
                fr.write_text(exp, encoding="utf-8")
                cr = subprocess.run([str(chk_exe), str(fi), str(fo), str(fr)], capture_output=True, timeout=5, env=env)
                if cr.returncode != 0:
                    raise RuntimeError(f"checker từ chối brute ở sample #{si}")
            elif norm_lines(exp) != norm_lines(act):
                raise RuntimeError(f"WA ở sample #{si}: exp={exp.strip()[:80]!r} got={act.strip()[:80]!r}")

        for seed in (101, 102):
            gr = subprocess.run([str(gen_exe), "--sub", "1", "--seed", str(seed)], capture_output=True, timeout=10, env=env)
            if gr.returncode != 0 or not gr.stdout.strip():
                raise RuntimeError(f"gen lỗi/rỗng với seed={seed}")
            br = subprocess.run([str(brute_exe)], input=gr.stdout, capture_output=True, timeout=10, env=env)
            if br.returncode != 0 or not br.stdout.strip():
                raise RuntimeError(f"brute lỗi/rỗng với gen seed={seed}")
            if seed == 101:
                exp_txt = br.stdout.decode("utf-8", errors="replace")
                mut_txt = mutate_output(exp_txt)
                if has_checker:
                    fi, fo, fr = wd / "mi.txt", wd / "mo.txt", wd / "mr.txt"
                    fi.write_bytes(gr.stdout)
                    fo.write_text(mut_txt, encoding="utf-8")
                    fr.write_text(exp_txt, encoding="utf-8")
                    cr = subprocess.run([str(chk_exe), str(fi), str(fo), str(fr)], capture_output=True, timeout=5, env=env)
                    if cr.returncode == 0:
                        raise RuntimeError("checker không bắt được output sai (WA-catch failed)!")
                elif norm_lines(exp_txt) == norm_lines(mut_txt):
                    raise RuntimeError("comparator không bắt được output sai!")


BRUTE_STARTER = """#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    // TODO: Viết lời giải mẫu (brute / reference) chuẩn xác theo đề bài
    return 0;
}
"""


def main() -> int:
    ap = argparse.ArgumentParser(description="Scaffold & verify a problem pack for AlgoPath Local Judge.")
    ap.add_argument("problem_id", help="Mã bài trong judge_specs (VD: ts10_danang2025_bai1)")
    ap.add_argument("--gen", help="Đường dẫn tới gen.cpp có sẵn")
    ap.add_argument("--brute", help="Đường dẫn tới brute.cpp có sẵn")
    ap.add_argument("--checker", help="Đường dẫn tới checker.cpp (tùy chọn)")
    ap.add_argument("--archetype", help="Chọn template archetype nếu không truyền --gen")
    ap.add_argument("--to-bank", action="store_true", help="Lưu vào repo judge_bank/ thay vì C:\\CP_Data\\local_tests\\")
    ap.add_argument("--verify", action="store_true", help="Biên dịch & kiểm thử Sample + WA-catch ngay sau khi tạo")
    args = ap.parse_args()

    spec = load_spec(args.problem_id)
    dest_root = BANK_DIR if args.to_bank else (DATA_DIR / "local_tests")
    dest = dest_root / args.problem_id
    dest.mkdir(parents=True, exist_ok=True)

    # 1. gen.cpp
    if args.gen:
        shutil.copy2(args.gen, dest / "gen.cpp")
    else:
        arch = args.archetype or spec.get("archetype") or "custom_template"
        tpl = TEMPLATES_DIR / f"{arch}.cpp"
        if not tpl.exists():
            tpl = TEMPLATES_DIR / "custom_template.cpp"
        shutil.copy2(tpl, dest / "gen.cpp")

    # 2. brute.cpp
    if args.brute:
        shutil.copy2(args.brute, dest / "brute.cpp")
    elif not (dest / "brute.cpp").exists():
        (dest / "brute.cpp").write_text(BRUTE_STARTER, encoding="utf-8")

    # 3. checker.cpp (optional)
    if args.checker:
        shutil.copy2(args.checker, dest / "checker.cpp")

    # 4. meta.json
    subtasks = [
        {"id": 1, "name": "Sub1 (Nhỏ - Brute)", "points": 40, "testCount": 5, "maxN": 50},
        {"id": 2, "name": "Sub2 (Trung bình)", "points": 30, "testCount": 5, "maxN": 2000},
        {"id": 3, "name": "Sub3 (Full - TLE)", "points": 30, "testCount": 5, "maxN": 100000},
    ]
    meta = {
        "problemId": args.problem_id,
        "ioMode": spec.get("ioMode", "stdio"),
        "inputFile": spec.get("inputFile", ""),
        "outputFile": spec.get("outputFile", ""),
        "timeLimitMs": spec.get("timeLimitMs", 1000),
        "memoryLimitMb": spec.get("memoryLimitMb", 256),
        "checkerMode": "custom" if args.checker else spec.get("checkerMode", "token"),
        "subtasks": subtasks,
        "maxBruteSubtask": 1,
        "notes": f"Scaffolded from archetype '{spec.get('archetype', 'custom_template')}'",
        "verifiedAt": datetime.date.today().isoformat(),
    }
    (dest / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[add_bank_problem] Đã tạo bộ test tại: {dest}")

    should_verify = args.verify or (bool(args.gen) and bool(args.brute))
    if should_verify:
        print(f"[add_bank_problem] Đang kiểm chứng Sample + Sub1 + WA-catch cho {args.problem_id}...")
        verify_pack(dest, spec)
        print(f"[add_bank_problem] PASS 100%: {args.problem_id} sẵn sàng chấm độc lập!")
    else:
        print("[add_bank_problem] Gợi ý: hoàn thiện gen.cpp & brute.cpp rồi chạy lại với cờ --verify.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(f"[add_bank_problem] LỖI: {exc}", file=sys.stderr)
        sys.exit(1)
