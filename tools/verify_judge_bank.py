#!/usr/bin/env python3
"""
AlgoPath HSG - Strict Verification Gate for judge_bank/

For EVERY pack in judge_bank/<problemId>/:
  1. Validates meta.json schema.
  2. Compiles gen.cpp, brute.cpp (and checker.cpp if present) with g++ -std=c++17 -O2 -s.
  3. Verifies brute.cpp passes 100% of extracted samples from public/data/judge_specs/.
  4. Generates 3 Sub1 inputs via gen.cpp (--sub 1 --seed 101..103) and runs brute.cpp.
  5. Mutates the expected output and confirms comparator / checker.cpp catches it as WA!
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BANK_DIR = ROOT / "judge_bank"
SPECS_DIR = ROOT / "public" / "data" / "judge_specs"
INDEX_PATH = SPECS_DIR / "index.json"
SHARDS_DIR = SPECS_DIR / "shards"

REQUIRED_META = {
    "problemId",
    "ioMode",
    "inputFile",
    "outputFile",
    "timeLimitMs",
    "memoryLimitMb",
    "checkerMode",
    "subtasks",
    "maxBruteSubtask",
    "notes",
    "verifiedAt",
}


def find_gpp() -> str:
    for cand in (r"C:\mingw64\bin\g++.exe", shutil.which("g++") or ""):
        if cand and Path(cand).is_file():
            return str(Path(cand).resolve())
    raise RuntimeError("g++ not found (expected C:\\mingw64\\bin\\g++.exe)")


def gpp_env(gpp_path: str) -> dict[str, str]:
    env = os.environ.copy()
    bin_dir = str(Path(gpp_path).parent)
    parts = [p for p in env.get("PATH", "").split(os.pathsep) if p]
    if not any(p.rstrip("\\/").lower() == bin_dir.lower() for p in parts):
        env["PATH"] = f"{bin_dir}{os.pathsep}{env.get('PATH', '')}"
    return env


def norm_lines(s: str) -> list[str]:
    lines = [ln.rstrip(" \t") for ln in s.replace("\r\n", "\n").split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    return lines


def compare_tokens(exp: str, act: str) -> bool:
    return norm_lines(exp) == norm_lines(act)


def mutate_output(expected: str) -> str:
    stripped = expected.strip()
    if not stripped:
        return "WRONG_OUTPUT\n"
    toks = stripped.split()
    first = toks[0]
    try:
        val = int(first)
        toks[0] = str(val + 1)
        return " ".join(toks) + "\n"
    except ValueError:
        return first + "_BAD\n"


def main() -> int:
    gpp = find_gpp()
    env = gpp_env(gpp)
    idx = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    shard_cache: dict[str, dict] = {}

    def get_samples(pid: str) -> list[dict]:
        info = idx["problems"].get(pid)
        if not info:
            return []
        sk = info["s"]
        if sk not in shard_cache:
            shard_cache[sk] = json.loads((SHARDS_DIR / f"{sk}.json").read_text(encoding="utf-8"))
        return shard_cache[sk].get(pid, {}).get("samples", [])

    packs = sorted(d for d in BANK_DIR.iterdir() if d.is_dir() and (d / "meta.json").exists())
    print(f"[verify_judge_bank] Found {len(packs)} packs | Compiler: {gpp}")

    passed = 0
    failed: list[tuple[str, str]] = []

    for d in packs:
        pid = d.name
        try:
            meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
            missing = REQUIRED_META - set(meta.keys())
            if missing:
                raise AssertionError(f"Missing meta keys: {sorted(missing)}")

            samples = get_samples(pid)
            if not samples:
                raise AssertionError("No samples found in public/data/judge_specs/")

            with tempfile.TemporaryDirectory(prefix=f"vbank_{pid}_", ignore_cleanup_errors=True) as tmp:
                wd = Path(tmp)
                gen_exe = wd / "gen.exe"
                brute_exe = wd / "brute.exe"
                chk_exe = wd / "checker.exe"

                def compile_f(src: Path, out: Path) -> None:
                    r = subprocess.run(
                        [gpp, "-std=c++17", "-O2", "-s", "-I", str(ROOT / "tools" / "gen_templates"), str(src), "-o", str(out)],
                        capture_output=True, text=True, timeout=30, env=env, encoding="utf-8", errors="replace",
                    )
                    if r.returncode != 0 or not out.exists():
                        raise AssertionError(f"Compile failed ({src.name}):\n{r.stderr[:600]}")

                compile_f(d / "gen.cpp", gen_exe)
                compile_f(d / "brute.cpp", brute_exe)
                has_checker = (d / "checker.cpp").exists()
                if has_checker:
                    compile_f(d / "checker.cpp", chk_exe)

                # 1. Sample Gate
                for si, sp in enumerate(samples, start=1):
                    inp = sp["input"]
                    exp = sp["expected"]
                    r = subprocess.run(
                        [str(brute_exe)], input=inp.encode("utf-8"),
                        capture_output=True, timeout=10, env=env,
                    )
                    if r.returncode != 0:
                        raise AssertionError(f"brute RTE on sample #{si}: rc={r.returncode}")
                    act = r.stdout.decode("utf-8", errors="replace")

                    if has_checker:
                        fi, fo, fr = wd / "si.txt", wd / "so.txt", wd / "sr.txt"
                        fi.write_text(inp, encoding="utf-8")
                        fo.write_text(act, encoding="utf-8")
                        fr.write_text(exp, encoding="utf-8")
                        cr = subprocess.run([str(chk_exe), str(fi), str(fo), str(fr)], capture_output=True, timeout=5, env=env)
                        if cr.returncode != 0:
                            raise AssertionError(f"checker rejected brute on sample #{si}")
                    elif not compare_tokens(exp, act):
                        raise AssertionError(f"WA on sample #{si}: exp={exp.strip()[:80]!r} got={act.strip()[:80]!r}")

                # 2. Sub1 generation + brute + WA-catch
                for seed in (101, 102, 103):
                    gr = subprocess.run(
                        [str(gen_exe), "--sub", "1", "--seed", str(seed)],
                        capture_output=True, timeout=10, env=env,
                    )
                    if gr.returncode != 0 or not gr.stdout.strip():
                        raise AssertionError(f"gen failed/empty on seed={seed}: rc={gr.returncode} err={gr.stderr[:200]!r}")
                    br = subprocess.run(
                        [str(brute_exe)], input=gr.stdout,
                        capture_output=True, timeout=10, env=env,
                    )
                    if br.returncode != 0 or not br.stdout.strip():
                        raise AssertionError(f"brute failed/empty on gen seed={seed}: rc={br.returncode}")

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
                                raise AssertionError("checker failed to catch mutated WA!")
                        elif compare_tokens(exp_txt, mut_txt):
                            raise AssertionError("token comparator failed to catch mutated WA!")

            passed += 1
            print(f"  [PASS] {pid}")
        except Exception as exc:
            failed.append((pid, str(exc)))
            print(f"  [FAIL] {pid} -> {exc}")

    print(f"\n[verify_judge_bank] RESULT: {passed}/{len(packs)} PASSED, {len(failed)} FAILED")
    if failed:
        for pid, msg in failed:
            print(f"  - {pid}: {msg}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
