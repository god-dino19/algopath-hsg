#!/usr/bin/env python3
"""
AlgoPath HSG - Export verified Themis test pack + seeds into a compact .zip
under C:\\CP_Data\\themis_export\\ ready for Google Drive backup.

Strictly excludes .exe files and cleans temporary run files in finally.

Usage:
  python tools/export_drive_pack.py --problems hsg12_dienbien2026_b1,ts10_danang2025_bai1
  python tools/export_drive_pack.py --all-bank --tests-per-sub 2
"""

from __future__ import annotations

import argparse
import datetime
import json
import os
import shutil
import subprocess
import sys
import uuid
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BANK_DIR = ROOT / "judge_bank"
TEMPLATES_DIR = ROOT / "tools" / "gen_templates"
DATA_DIR = Path(os.environ.get("ALGOPATH_DATA_DIR", r"C:\CP_Data"))
LOCAL_TESTS_DIR = DATA_DIR / "local_tests"
SEEDS_DIR = DATA_DIR / "seeds"
EXPORT_DIR = DATA_DIR / "themis_export"
TMP_RUN_DIR = DATA_DIR / "tmp_run"


def find_gpp() -> str:
    for cand in (r"C:\mingw64\bin\g++.exe", shutil.which("g++") or ""):
        if cand and Path(cand).is_file():
            return str(Path(cand).resolve())
    raise RuntimeError("Không tìm thấy g++ (cần C:\\mingw64\\bin\\g++.exe).")


def gpp_env(gpp_path: str) -> dict[str, str]:
    env = os.environ.copy()
    bin_dir = str(Path(gpp_path).parent)
    parts = [p for p in env.get("PATH", "").split(os.pathsep) if p]
    if not any(p.rstrip("\\/").lower() == bin_dir.lower() for p in parts):
        env["PATH"] = f"{bin_dir}{os.pathsep}{env.get('PATH', '')}"
    return env


def resolve_pack(pid: str) -> Path | None:
    for base in (LOCAL_TESTS_DIR, BANK_DIR):
        p = base / pid
        if (p / "meta.json").exists() and (p / "gen.cpp").exists() and (p / "brute.cpp").exists():
            return p
    return None


def export_problems_to_zip(problem_ids: list[str], out_zip: Path, tests_per_sub: int = 3) -> dict:
    gpp = find_gpp()
    env = gpp_env(gpp)
    EXPORT_DIR.mkdir(parents=True, exist_ok=True)
    TMP_RUN_DIR.mkdir(parents=True, exist_ok=True)

    job_dir = TMP_RUN_DIR / f"drive_export_{uuid.uuid4().hex[:8]}"
    job_dir.mkdir(parents=True, exist_ok=True)

    exported: list[str] = []
    skipped: list[str] = []
    total_tests = 0

    try:
        with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
            for pid in problem_ids:
                pack = resolve_pack(pid)
                if not pack:
                    skipped.append(pid)
                    continue
                meta = json.loads((pack / "meta.json").read_text(encoding="utf-8"))
                code = (meta.get("inputFile") or "").split(".")[0] or pid.upper()
                inp_name = meta.get("inputFile") or f"{code}.INP"
                out_name = meta.get("outputFile") or f"{code}.OUT"

                p_work = job_dir / pid
                p_work.mkdir(parents=True, exist_ok=True)
                gen_exe = p_work / "gen.exe"
                brute_exe = p_work / "brute.exe"

                for src, exe in ((pack / "gen.cpp", gen_exe), (pack / "brute.cpp", brute_exe)):
                    r = subprocess.run(
                        [gpp, "-std=c++17", "-O2", "-s", "-I", str(TEMPLATES_DIR), str(src), "-o", str(exe)],
                        capture_output=True, text=True, timeout=30, env=env, encoding="utf-8", errors="replace",
                    )
                    if r.returncode != 0:
                        raise RuntimeError(f"Biên dịch lỗi {pid}/{src.name}: {r.stderr[:400]}")

                max_brute_sub = int(meta.get("maxBruteSubtask", 1))
                subtasks = meta.get("subtasks", [{"id": 1}])
                test_idx = 0
                for sub_idx, sub in enumerate(subtasks, start=1):
                    raw_id = sub.get("id", sub_idx)
                    sid = raw_id if isinstance(raw_id, int) else int("".join(c for c in str(raw_id) if c.isdigit()) or sub_idx)
                    if sid > max_brute_sub:
                        continue
                    for k in range(tests_per_sub):
                        test_idx += 1
                        seed = sid * 1000 + k + 1
                        gr = subprocess.run(
                            [str(gen_exe), "--sub", str(sid), "--seed", str(seed)],
                            capture_output=True, timeout=15, env=env,
                        )
                        if gr.returncode != 0 or not gr.stdout:
                            continue
                        br = subprocess.run(
                            [str(brute_exe)], input=gr.stdout,
                            capture_output=True, timeout=15, env=env,
                        )
                        if br.returncode != 0:
                            continue
                        folder = f"{code}/Test{test_idx:02d}"
                        zf.writestr(f"{folder}/{inp_name}", gr.stdout)
                        zf.writestr(f"{folder}/{out_name}", br.stdout)
                        total_tests += 1

                # Include tiny seed file if present
                seed_file = SEEDS_DIR / f"{pid}.json"
                if seed_file.exists():
                    zf.write(seed_file, arcname=f"seeds/{pid}.json")

                exported.append(pid)

            manifest = {
                "exportedAt": datetime.datetime.now().isoformat(timespec="seconds"),
                "exportedProblems": exported,
                "skippedProblems": skipped,
                "totalTests": total_tests,
                "note": "AlgoPath Themis Drive Pack (zero .exe binaries)",
            }
            zf.writestr("manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    finally:
        shutil.rmtree(job_dir, ignore_errors=True)

    return {
        "zipPath": str(out_zip),
        "sizeBytes": out_zip.stat().st_size if out_zip.exists() else 0,
        "exported": exported,
        "skipped": skipped,
        "totalTests": total_tests,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Export verified Themis pack + seeds to compact .zip for Google Drive.")
    ap.add_argument("--problems", help="Danh sách mã bài cách nhau bởi dấu phẩy")
    ap.add_argument("--all-bank", action="store_true", help="Xuất toàn bộ các bài trong judge_bank/")
    ap.add_argument("--tests-per-sub", type=int, default=3, help="Số test mỗi subtask brute (mặc định 3)")
    ap.add_argument("--out", help="Đường dẫn file .zip đầu ra (mặc định trong C:\\CP_Data\\themis_export\\)")
    args = ap.parse_args()

    pids: list[str] = []
    if args.all_bank:
        pids = sorted(d.name for d in BANK_DIR.iterdir() if d.is_dir() and (d / "meta.json").exists())
    elif args.problems:
        pids = [x.strip() for x in args.problems.split(",") if x.strip()]
    else:
        print("Hãy truyền --problems id1,id2 hoặc --all-bank.", file=sys.stderr)
        return 1

    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    out_zip = Path(args.out) if args.out else (EXPORT_DIR / f"algopath_themis_{stamp}.zip")
    res = export_problems_to_zip(pids, out_zip, tests_per_sub=max(1, args.tests_per_sub))
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(f"[export_drive_pack] LỖI: {exc}", file=sys.stderr)
        sys.exit(1)
