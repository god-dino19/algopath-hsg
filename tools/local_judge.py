#!/usr/bin/env python3
"""
AlgoPath HSG - Standalone Local C++17 Companion Judge & Offline Bridge
Zero-dependency Python 3 standard library.

Modes:
  1. Localhost Bridge (works with https://algopath-hsg.vercel.app & http://localhost:*):
     python tools/local_judge.py --serve --port 8787
  2. Full Offline Mode (also serves built dist/ at http://127.0.0.1:8787/app/):
     python tools/local_judge.py --serve --serve-web --port 8787
"""

from __future__ import annotations

import argparse
import ctypes
import datetime
import hashlib
import json
import math
import mimetypes
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import uuid
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, unquote, urlparse

# ---------------------------------------------------------------------------
# Constants & Paths
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent if SCRIPT_DIR.name == "tools" else Path.cwd()
BANK_DIR = REPO_ROOT / "judge_bank"
TEMPLATES_DIR = REPO_ROOT / "tools" / "gen_templates"
SPECS_DIR = REPO_ROOT / "public" / "data" / "judge_specs"
DIST_DIR = REPO_ROOT / "dist"

DATA_DIR = Path(os.environ.get("ALGOPATH_DATA_DIR", r"C:\CP_Data"))
CACHE_DIR = DATA_DIR / "cache"
COMPILED_CACHE_DIR = CACHE_DIR / "compiled"
RUNS_CACHE_DIR = CACHE_DIR / "runs"
HACKS_CACHE_DIR = CACHE_DIR / "hacks"
TMP_RUN_DIR = DATA_DIR / "tmp_run"
MY_CODE_DIR = DATA_DIR / "my_code"
THEMIS_EXPORT_DIR = DATA_DIR / "themis_export"
LOCAL_TESTS_DIR = DATA_DIR / "local_tests"
SEEDS_DIR = DATA_DIR / "seeds"
BACKUPS_DIR = DATA_DIR / "backups"

MAX_REQUEST_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_SOURCE_FILE_BYTES = 2 * 1024 * 1024  # 2 MB
MAX_OUTPUT_BYTES = 64 * 1024 * 1024  # 64 MB per run
MAX_HACK_DISK_BYTES = 16 * 1024 * 1024  # 16 MB max hack.inp on disk
MAX_PERSIST_TEST_BYTES = 2 * 1024 * 1024  # 2 MB max cached test
MAX_CACHE_MB = 200
MAX_AGE_DAYS = 14
MAX_TIME_LIMIT_MS = 10_000
COMPILE_TIMEOUT_SEC = 30
ALLOWED_SOURCE_EXTS = {".cpp", ".cc", ".cxx"}

ALLOWED_ORIGIN_RE = re.compile(
    r"^(https://algopath-hsg\.vercel\.app|http://localhost(:\d+)?|http://127\.0\.0\.1(:\d+)?)$",
    re.IGNORECASE,
)

STARTER_TEMPLATE_CPP = """#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    // Code C++17 cua ban o day (Ctrl+S de tu cham neu bat Watch Mode)
    return 0;
}
"""

MINGW_SETUP_GUIDE = (
    "Chưa tìm thấy g++ trên máy. Hãy cài WinLibs GCC vào C:\\mingw64\\bin "
    "(hoặc chạy: winget install -e --id BrechtSanders.WinLibs.POSIX.UCRT)."
)

# Sequential execution lock: never run >1 compile/judge job concurrently
JUDGE_LOCK = threading.Lock()
_CLI_GPP_OVERRIDE: str | None = None
_SERVE_WEB = False

# Cached judge_specs index & shards in memory
_SPECS_INDEX_CACHE: dict[str, Any] | None = None
_SPECS_SHARDS_CACHE: dict[str, dict[str, Any]] = {}


# ---------------------------------------------------------------------------
# Storage Setup & Auto-LRU Disk Cap
# ---------------------------------------------------------------------------
def ensure_data_layout(clean_tmp: bool = False) -> None:
    for d in (
        DATA_DIR,
        CACHE_DIR,
        COMPILED_CACHE_DIR,
        RUNS_CACHE_DIR,
        HACKS_CACHE_DIR,
        TMP_RUN_DIR,
        MY_CODE_DIR,
        THEMIS_EXPORT_DIR,
        LOCAL_TESTS_DIR,
        SEEDS_DIR,
        BACKUPS_DIR,
    ):
        d.mkdir(parents=True, exist_ok=True)
    starter = MY_CODE_DIR / "template.cpp"
    if not starter.exists():
        starter.write_text(STARTER_TEMPLATE_CPP, encoding="utf-8")
    if clean_tmp:
        for child in TMP_RUN_DIR.iterdir():
            shutil.rmtree(child, ignore_errors=True) if child.is_dir() else child.unlink(missing_ok=True)


def dir_size_bytes(path: Path) -> int:
    if not path.exists():
        return 0
    total = 0
    for root, _, files in os.walk(path):
        for fn in files:
            try:
                total += (Path(root) / fn).stat().st_size
            except OSError:
                pass
    return total


def enforce_lru_cache(
    cache_root: Path | None = None,
    max_mb: float = MAX_CACHE_MB,
    max_age_days: int = MAX_AGE_DAYS,
) -> dict[str, Any]:
    """Enforce age & size cap on cache directory (deletes oldest files first)."""
    root = cache_root or CACHE_DIR
    if not root.exists():
        return {"beforeBytes": 0, "afterBytes": 0, "removedFiles": 0}

    now = time.time()
    cutoff = now - max_age_days * 86400
    max_bytes = int(max_mb * 1024 * 1024)

    entries: list[tuple[float, int, Path]] = []
    before_bytes = 0
    removed = 0

    for dirpath, _, filenames in os.walk(root):
        for fn in filenames:
            p = Path(dirpath) / fn
            try:
                st = p.stat()
            except OSError:
                continue
            before_bytes += st.st_size
            if max_age_days > 0 and st.st_mtime < cutoff:
                try:
                    p.unlink()
                    removed += 1
                except OSError:
                    pass
            else:
                entries.append((st.st_mtime, st.st_size, p))

    current_bytes = sum(sz for _, sz, _ in entries)
    if current_bytes > max_bytes:
        entries.sort(key=lambda item: item[0])  # oldest first
        for _, sz, p in entries:
            if current_bytes <= max_bytes:
                break
            try:
                p.unlink()
                current_bytes -= sz
                removed += 1
            except OSError:
                pass

    # Prune empty subdirs inside cache (keep top 3 buckets)
    keep = {root.resolve(), (root / "compiled").resolve(), (root / "runs").resolve(), (root / "hacks").resolve()}
    for dirpath, dirnames, filenames in os.walk(root, topdown=False):
        dp = Path(dirpath).resolve()
        if dp not in keep and not dirnames and not filenames:
            try:
                dp.rmdir()
            except OSError:
                pass

    return {
        "beforeBytes": before_bytes,
        "afterBytes": current_bytes,
        "removedFiles": removed,
    }


def get_storage_status() -> dict[str, Any]:
    ensure_data_layout(clean_tmp=False)
    cache_b = dir_size_bytes(CACHE_DIR)
    seeds_b = dir_size_bytes(SEEDS_DIR)
    local_b = dir_size_bytes(LOCAL_TESTS_DIR)
    themis_b = dir_size_bytes(THEMIS_EXPORT_DIR)
    tmp_b = dir_size_bytes(TMP_RUN_DIR)
    total_b = cache_b + seeds_b + local_b + themis_b + tmp_b
    mb = lambda b: round(b / (1024 * 1024), 2)
    return {
        "dataDir": str(DATA_DIR),
        "cacheMb": mb(cache_b),
        "maxCacheMb": MAX_CACHE_MB,
        "seedsMb": mb(seeds_b),
        "localTestsMb": mb(local_b),
        "themisExportMb": mb(themis_b),
        "tmpRunMb": mb(tmp_b),
        "totalMb": mb(total_b),
        "bytes": {
            "cache": cache_b,
            "seeds": seeds_b,
            "localTests": local_b,
            "themisExport": themis_b,
            "tmpRun": tmp_b,
            "total": total_b,
        },
    }


# ---------------------------------------------------------------------------
# Compiler Detection & Windows DLL / MLE / Process-Tree Safety
# ---------------------------------------------------------------------------
def _probe_gpp(cand: str) -> tuple[bool, str]:
    try:
        r = subprocess.run(
            [cand, "--version"],
            capture_output=True,
            text=True,
            timeout=5,
            encoding="utf-8",
            errors="replace",
        )
        if r.returncode != 0:
            return False, ""
        line = (r.stdout or r.stderr or "").strip().splitlines()
        return True, (line[0].strip() if line else "g++")
    except Exception:
        return False, ""


def detect_gpp() -> dict[str, Any]:
    candidates: list[str] = []
    if _CLI_GPP_OVERRIDE:
        candidates.append(_CLI_GPP_OVERRIDE)
    env_gpp = os.environ.get("ALGOPATH_GPP", "").strip()
    if env_gpp:
        candidates.append(env_gpp)
    if sys.platform == "win32":
        candidates.extend([
            r"C:\mingw64\bin\g++.exe",
            r"C:\WinLibs\mingw64\bin\g++.exe",
            r"C:\msys64\ucrt64\bin\g++.exe",
            r"C:\msys64\mingw64\bin\g++.exe",
            r"C:\TDM-GCC-64\bin\g++.exe",
            r"C:\MinGW\bin\g++.exe",
            r"C:\Program Files\CodeBlocks\MinGW\bin\g++.exe",
            r"C:\Program Files (x86)\Dev-Cpp\MinGW64\bin\g++.exe",
        ])
    which = shutil.which("g++")
    if which:
        candidates.append(which)

    seen: set[str] = set()
    for raw in candidates:
        if not raw:
            continue
        p = Path(raw)
        if not p.is_file():
            continue
        key = str(p.resolve()).lower()
        if key in seen:
            continue
        seen.add(key)
        ok, ver = _probe_gpp(str(p.resolve()))
        if ok:
            return {
                "available": True,
                "path": str(p.resolve()),
                "version": ver,
                "guide": "",
            }
    return {
        "available": False,
        "path": "",
        "version": "",
        "guide": MINGW_SETUP_GUIDE,
    }


def make_gpp_env(gpp_path: str) -> dict[str, str]:
    env = os.environ.copy()
    if gpp_path:
        bin_dir = str(Path(gpp_path).parent)
        parts = [p for p in env.get("PATH", "").split(os.pathsep) if p]
        if not any(p.rstrip("\\/").lower() == bin_dir.lower() for p in parts):
            env["PATH"] = f"{bin_dir}{os.pathsep}{env.get('PATH', '')}"
    return env


def kill_process_tree(pid: int) -> None:
    if sys.platform == "win32":
        try:
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(pid)],
                capture_output=True,
                timeout=5,
            )
        except Exception:
            pass
    else:
        try:
            os.kill(pid, 9)
        except Exception:
            pass


def _get_peak_memory_bytes_windows(process_handle: int) -> int:
    if sys.platform != "win32" or not process_handle:
        return 0
    try:
        class PROCESS_MEMORY_COUNTERS(ctypes.Structure):
            _fields_ = [
                ("cb", ctypes.c_ulong),
                ("PageFaultCount", ctypes.c_ulong),
                ("PeakWorkingSetSize", ctypes.c_size_t),
                ("WorkingSetSize", ctypes.c_size_t),
                ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
                ("QuotaPagedPoolUsage", ctypes.c_size_t),
                ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
                ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
                ("PagefileUsage", ctypes.c_size_t),
                ("PeakPagefileUsage", ctypes.c_size_t),
            ]

        counters = PROCESS_MEMORY_COUNTERS()
        counters.cb = ctypes.sizeof(counters)
        psapi = ctypes.windll.psapi
        ok = psapi.GetProcessMemoryInfo(
            ctypes.c_void_p(process_handle),
            ctypes.byref(counters),
            counters.cb,
        )
        if ok:
            return int(max(counters.PeakWorkingSetSize, counters.PeakPagefileUsage))
    except Exception:
        pass
    return 0


def run_binary(
    exe_path: Path,
    args: list[str] | None = None,
    stdin_bytes: bytes = b"",
    cwd: Path | None = None,
    timeout_ms: int = 2000,
    memory_limit_mb: int = 256,
    env: dict[str, str] | None = None,
) -> dict[str, Any]:
    """Execute a compiled C++ binary safely with TLE process-tree kill, 64 MB output cap, and peak memory check."""
    cmd = [str(exe_path), *(args or [])]
    wd = cwd or exe_path.parent
    timeout_s = max(0.2, min(timeout_ms / 1000.0, MAX_TIME_LIMIT_MS / 1000.0))
    mem_limit_bytes = max(32, memory_limit_mb) * 1024 * 1024

    in_path = wd / f"_stdin_{uuid.uuid4().hex[:6]}.tmp"
    out_path = wd / f"_stdout_{uuid.uuid4().hex[:6]}.tmp"
    err_path = wd / f"_stderr_{uuid.uuid4().hex[:6]}.tmp"
    in_path.write_bytes(stdin_bytes)

    peak_mem = 0
    timed_out = False
    mle = False
    ole = False
    rc = -1
    t0 = time.perf_counter()

    try:
        with open(in_path, "rb") as fin, open(out_path, "wb") as fout, open(err_path, "wb") as ferr:
            proc = subprocess.Popen(
                cmd,
                stdin=fin,
                stdout=fout,
                stderr=ferr,
                cwd=str(wd),
                env=env,
            )
            handle = int(getattr(proc, "_handle", 0) or 0)
            while True:
                if handle:
                    pm = _get_peak_memory_bytes_windows(handle)
                    if pm > peak_mem:
                        peak_mem = pm
                ret = proc.poll()
                if ret is not None:
                    rc = ret
                    break
                elapsed = time.perf_counter() - t0
                if elapsed > timeout_s:
                    timed_out = True
                    kill_process_tree(proc.pid)
                    try:
                        proc.wait(timeout=2)
                    except Exception:
                        pass
                    break
                try:
                    if out_path.stat().st_size > MAX_OUTPUT_BYTES:
                        ole = True
                        kill_process_tree(proc.pid)
                        try:
                            proc.wait(timeout=2)
                        except Exception:
                            pass
                        break
                except OSError:
                    pass
                time.sleep(0.01)

            if handle:
                pm = _get_peak_memory_bytes_windows(handle)
                if pm > peak_mem:
                    peak_mem = pm

        elapsed_ms = int(round((time.perf_counter() - t0) * 1000))
        if peak_mem > mem_limit_bytes:
            mle = True

        stdout_bytes = out_path.read_bytes()[:MAX_OUTPUT_BYTES] if out_path.exists() else b""
        stderr_bytes = err_path.read_bytes()[:65536] if err_path.exists() else b""
        return {
            "returncode": rc,
            "timedOut": timed_out,
            "mle": mle,
            "ole": ole,
            "timeMs": elapsed_ms,
            "peakMemoryMb": round(peak_mem / (1024 * 1024), 1),
            "stdout": stdout_bytes,
            "stderr": stderr_bytes.decode("utf-8", errors="replace"),
        }
    finally:
        for p in (in_path, out_path, err_path):
            try:
                p.unlink(missing_ok=True)
            except OSError:
                pass


def compile_cpp_cached(
    source_code: str,
    gpp_path: str,
    env: dict[str, str],
    out_path: Path | None = None,
    use_cache: bool = True,
    extra_stack: bool = False,
) -> tuple[bool, Path | None, str]:
    """Compile C++17 source with -O2 -s and -I tools/gen_templates."""
    ensure_data_layout(clean_tmp=False)
    key_src = f"{gpp_path}|{int(extra_stack)}|{source_code}".encode("utf-8")
    digest = hashlib.sha256(key_src).hexdigest()[:24]

    if use_cache:
        cached_exe = COMPILED_CACHE_DIR / f"{digest}.exe"
        if cached_exe.exists() and cached_exe.stat().st_size > 0:
            try:
                os.utime(cached_exe, None)  # bump LRU mtime
            except OSError:
                pass
            return True, cached_exe, ""
        target_exe = cached_exe
    else:
        assert out_path is not None
        target_exe = out_path

    tmp_src = TMP_RUN_DIR / f"src_{digest}_{uuid.uuid4().hex[:6]}.cpp"
    tmp_exe = TMP_RUN_DIR / f"bin_{digest}_{uuid.uuid4().hex[:6]}.exe"
    tmp_src.write_text(source_code, encoding="utf-8")

    cmd = [
        gpp_path,
        "-std=c++17",
        "-O2",
        "-s",
        "-I",
        str(TEMPLATES_DIR),
        str(tmp_src),
        "-o",
        str(tmp_exe),
    ]
    if extra_stack and sys.platform == "win32":
        cmd.append("-Wl,--stack,268435456")

    try:
        r = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=COMPILE_TIMEOUT_SEC,
            env=env,
            encoding="utf-8",
            errors="replace",
        )
        if r.returncode != 0 or not tmp_exe.exists():
            err = (r.stderr or r.stdout or "Lỗi biên dịch không xác định").strip()
            return False, None, err[:3000]
        if use_cache:
            shutil.move(str(tmp_exe), str(target_exe))
            return True, target_exe, ""
        shutil.move(str(tmp_exe), str(target_exe))
        return True, target_exe, ""
    except subprocess.TimeoutExpired:
        return False, None, f"Biên dịch vượt quá {COMPILE_TIMEOUT_SEC}s."
    finally:
        tmp_src.unlink(missing_ok=True)
        tmp_exe.unlink(missing_ok=True)


# ---------------------------------------------------------------------------
# Judge Specs, Bank & Local Tests Resolution
# ---------------------------------------------------------------------------
def _parse_sub_id(raw: Any, default: int = 1) -> int:
    if isinstance(raw, int):
        return raw
    m = re.search(r"(\d+)", str(raw or ""))
    return int(m.group(1)) if m else default


def _safe_pid(raw: str | None) -> str:
    clean = re.sub(r"[^A-Za-z0-9_-]", "", str(raw or "TASK"))
    return (clean or "TASK")[:80]


def load_spec(pid: str) -> dict[str, Any] | None:
    global _SPECS_INDEX_CACHE
    idx_path = SPECS_DIR / "index.json"
    if not idx_path.exists():
        return None
    if _SPECS_INDEX_CACHE is None:
        _SPECS_INDEX_CACHE = json.loads(idx_path.read_text(encoding="utf-8"))
    info = (_SPECS_INDEX_CACHE.get("problems") or {}).get(pid)
    if not info:
        return None
    sk = info["s"]
    if sk not in _SPECS_SHARDS_CACHE:
        sp = SPECS_DIR / "shards" / f"{sk}.json"
        if sp.exists():
            _SPECS_SHARDS_CACHE[sk] = json.loads(sp.read_text(encoding="utf-8"))
        else:
            _SPECS_SHARDS_CACHE[sk] = {}
    return _SPECS_SHARDS_CACHE[sk].get(pid)


def list_bank_ids() -> list[str]:
    if not BANK_DIR.exists():
        return []
    return sorted(
        d.name for d in BANK_DIR.iterdir()
        if d.is_dir() and (d / "meta.json").exists() and (d / "gen.cpp").exists() and (d / "brute.cpp").exists()
    )


def list_local_test_ids() -> list[str]:
    ensure_data_layout(clean_tmp=False)
    return sorted(
        d.name for d in LOCAL_TESTS_DIR.iterdir()
        if d.is_dir() and ((d / "gen.cpp").exists() or (d / "brute.cpp").exists() or (d / "meta.json").exists())
    )


def load_problem_pack(pid: str) -> dict[str, Any]:
    """Resolve problem pack: local_tests (override) > judge_bank (verified) > archetype template."""
    safe = _safe_pid(pid)
    spec = load_spec(safe) or {}
    source = "none"
    pack_dir: Path | None = None

    local_dir = LOCAL_TESTS_DIR / safe
    bank_dir = BANK_DIR / safe
    if local_dir.exists() and ((local_dir / "gen.cpp").exists() or (local_dir / "brute.cpp").exists()):
        source = "local"
        pack_dir = local_dir
    elif bank_dir.exists() and (bank_dir / "meta.json").exists():
        source = "bank"
        pack_dir = bank_dir

    meta: dict[str, Any] = {}
    gen_code = ""
    brute_code = ""
    checker_code = ""
    if pack_dir:
        if (pack_dir / "meta.json").exists():
            try:
                meta = json.loads((pack_dir / "meta.json").read_text(encoding="utf-8"))
            except Exception:
                meta = {}
        if (pack_dir / "gen.cpp").exists():
            gen_code = (pack_dir / "gen.cpp").read_text(encoding="utf-8", errors="replace")
        if (pack_dir / "brute.cpp").exists():
            brute_code = (pack_dir / "brute.cpp").read_text(encoding="utf-8", errors="replace")
        if (pack_dir / "checker.cpp").exists():
            checker_code = (pack_dir / "checker.cpp").read_text(encoding="utf-8", errors="replace")

    archetype = meta.get("archetype") or spec.get("archetype") or "custom_template"
    if not gen_code:
        tpl = TEMPLATES_DIR / f"{archetype}.cpp"
        if not tpl.exists():
            tpl = TEMPLATES_DIR / "custom_template.cpp"
        if tpl.exists():
            gen_code = tpl.read_text(encoding="utf-8", errors="replace")
            if source == "none":
                source = "archetype"

    return {
        "problemId": safe,
        "source": source,  # local | bank | archetype | none
        "hasBrute": bool(brute_code.strip()),
        "hasChecker": bool(checker_code.strip()),
        "meta": {
            "problemId": safe,
            "ioMode": meta.get("ioMode") or spec.get("ioMode") or "stdio",
            "inputFile": meta.get("inputFile") or spec.get("inputFile") or "",
            "outputFile": meta.get("outputFile") or spec.get("outputFile") or "",
            "timeLimitMs": int(meta.get("timeLimitMs") or spec.get("timeLimitMs") or 1000),
            "memoryLimitMb": int(meta.get("memoryLimitMb") or spec.get("memoryLimitMb") or 256),
            "checkerMode": meta.get("checkerMode") or spec.get("checkerMode") or "token",
            "archetype": archetype,
            "subtasks": meta.get("subtasks") or [
                {"id": 1, "name": "Sub1 (Nhỏ / Stress)", "points": 40, "testCount": 5, "maxN": 50},
                {"id": 2, "name": "Sub2 (Trung bình)", "points": 30, "testCount": 4, "maxN": 2000},
                {"id": 3, "name": "Sub3 (Full / Góc cạnh)", "points": 30, "testCount": 4, "maxN": 100000},
            ],
            "maxBruteSubtask": int(meta.get("maxBruteSubtask", 1 if brute_code.strip() else 0)),
            "notes": meta.get("notes", ""),
        },
        "samples": spec.get("samples", []),
        "genCode": gen_code,
        "bruteCode": brute_code,
        "checkerCode": checker_code,
    }


# ---------------------------------------------------------------------------
# Comparators (token / float / yesno / exact / checker.cpp)
# ---------------------------------------------------------------------------
def _norm_lines(s: str) -> list[str]:
    lines = [ln.rstrip(" \t") for ln in s.replace("\r\n", "\n").split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    return lines


def compare_outputs(
    expected: str,
    actual: str,
    checker_mode: str = "token",
    eps: float = 1e-6,
    checker_exe: Path | None = None,
    input_bytes: bytes = b"",
    work_dir: Path | None = None,
    env: dict[str, str] | None = None,
) -> tuple[bool, str]:
    if checker_exe and checker_exe.exists() and work_dir:
        fi = work_dir / "_chk_in.txt"
        fo = work_dir / "_chk_out.txt"
        fr = work_dir / "_chk_ref.txt"
        fi.write_bytes(input_bytes)
        fo.write_text(actual, encoding="utf-8")
        fr.write_text(expected, encoding="utf-8")
        r = run_binary(checker_exe, [str(fi), str(fo), str(fr)], cwd=work_dir, timeout_ms=3000, env=env)
        if r["returncode"] == 0 and not r["timedOut"]:
            return True, "checker OK"
        msg = (r["stderr"] or r["stdout"].decode("utf-8", errors="replace")).strip()[:200]
        return False, msg or f"Checker từ chối (rc={r['returncode']})"

    mode = (checker_mode or "token").lower()
    if mode == "exact":
        ok = expected.replace("\r\n", "\n") == actual.replace("\r\n", "\n")
        return ok, "" if ok else "Sai khác ký tự/khoảng trắng (exact mode)"

    if mode == "yesno":
        et = [t.upper() for t in expected.split()]
        at = [t.upper() for t in actual.split()]
        if et == at:
            return True, ""
        return False, f"Kỳ vọng {' '.join(et[:4])}, nhận {' '.join(at[:4])}"

    if mode == "float":
        et = expected.split()
        at = actual.split()
        if len(et) != len(at):
            return False, f"Số lượng token khác nhau (kỳ vọng {len(et)}, nhận {len(at)})"
        for i, (a, b) in enumerate(zip(et, at), start=1):
            try:
                fa, fb = float(a), float(b)
                if math.isnan(fb) or math.isinf(fb):
                    return False, f"Token #{i} là NaN/Inf"
                if abs(fa - fb) > eps * max(1.0, abs(fa)):
                    return False, f"Token #{i}: kỳ vọng {a}, nhận {b} (vượt eps={eps})"
            except ValueError:
                if a != b:
                    return False, f"Token #{i}: kỳ vọng {a!r}, nhận {b!r}"
        return True, ""

    # Default: token / whitespace-insensitive line comparison
    et = expected.split()
    at = actual.split()
    if et == at:
        return True, ""
    if _norm_lines(expected) == _norm_lines(actual):
        return True, ""
    for i, (a, b) in enumerate(zip(et, at), start=1):
        if a != b:
            return False, f"Sai tại token #{i}: kỳ vọng {a!r}, nhận {b!r}"
    return False, f"Thiếu/thừa dữ liệu (kỳ vọng {len(et)} token, nhận {len(at)} token)"


# ---------------------------------------------------------------------------
# Running User Binary (stdio or Themis freopen)
# ---------------------------------------------------------------------------
def run_solution(
    exe_path: Path,
    input_bytes: bytes,
    work_dir: Path,
    io_mode: str,
    input_file: str,
    output_file: str,
    time_limit_ms: int,
    memory_limit_mb: int,
    env: dict[str, str],
) -> dict[str, Any]:
    run_dir = work_dir / f"run_{uuid.uuid4().hex[:6]}"
    run_dir.mkdir(parents=True, exist_ok=True)
    try:
        use_file_io = (io_mode == "freopen") and bool(input_file) and bool(output_file)
        if use_file_io:
            (run_dir / input_file).write_bytes(input_bytes)
            res = run_binary(
                exe_path,
                stdin_bytes=input_bytes,
                cwd=run_dir,
                timeout_ms=time_limit_ms,
                memory_limit_mb=memory_limit_mb,
                env=env,
            )
            out_file_path = run_dir / output_file
            if out_file_path.exists():
                out_bytes = out_file_path.read_bytes()[:MAX_OUTPUT_BYTES]
            else:
                # Fallback if student didn't use freopen yet
                out_bytes = res["stdout"]
            res["actualText"] = out_bytes.decode("utf-8", errors="replace")
            res["missingOutputFile"] = not out_file_path.exists() and not res["stdout"].strip()
        else:
            res = run_binary(
                exe_path,
                stdin_bytes=input_bytes,
                cwd=run_dir,
                timeout_ms=time_limit_ms,
                memory_limit_mb=memory_limit_mb,
                env=env,
            )
            res["actualText"] = res["stdout"].decode("utf-8", errors="replace")
            res["missingOutputFile"] = False
        return res
    finally:
        shutil.rmtree(run_dir, ignore_errors=True)


# ---------------------------------------------------------------------------
# Seed Persistence & Hack Saving (Seed-Only Ultra-Light Architecture)
# ---------------------------------------------------------------------------
def record_seed(pid: str, entry: dict[str, Any]) -> None:
    ensure_data_layout(clean_tmp=False)
    seed_file = SEEDS_DIR / f"{_safe_pid(pid)}.json"
    history: list[dict[str, Any]] = []
    if seed_file.exists():
        try:
            data = json.loads(seed_file.read_text(encoding="utf-8"))
            if isinstance(data, list):
                history = data
        except Exception:
            history = []
    history.insert(0, entry)
    history = history[:20]  # keep tiny (< 2 KB)
    seed_file.write_text(json.dumps(history, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def save_latest_hack(pid: str, inp_bytes: bytes, expected_text: str, actual_text: str) -> dict[str, str]:
    ensure_data_layout(clean_tmp=False)
    hdir = HACKS_CACHE_DIR / _safe_pid(pid)
    hdir.mkdir(parents=True, exist_ok=True)
    inp_p = hdir / "hack.inp"
    exp_p = hdir / "expected.out"
    act_p = hdir / "actual.out"
    inp_p.write_bytes(inp_bytes[:MAX_HACK_DISK_BYTES])
    exp_p.write_text(expected_text[:MAX_HACK_DISK_BYTES], encoding="utf-8")
    act_p.write_text(actual_text[:MAX_HACK_DISK_BYTES], encoding="utf-8")
    return {
        "hackInputPath": str(inp_p),
        "expectedPath": str(exp_p),
        "actualPath": str(act_p),
    }


def _preview(text: str, limit: int = 1200) -> str:
    if len(text) <= limit:
        return text
    return text[:limit] + f"\n... [cắt gọn, tổng {len(text)} ký tự]"


def validate_local_cpp_path(raw: str) -> tuple[bool, Path | None, str]:
    cleaned = str(raw or "").strip().strip('"').strip("'")
    if not cleaned:
        return False, None, "Chưa chọn file .cpp."
    try:
        p = Path(cleaned).expanduser()
        if p.suffix.lower() not in ALLOWED_SOURCE_EXTS:
            return False, None, "Chỉ hỗ trợ file mã nguồn .cpp / .cc / .cxx."
        if not p.exists() or not p.is_file():
            return False, None, f"Không tìm thấy file: {p}"
        if p.stat().st_size > MAX_SOURCE_FILE_BYTES:
            return False, None, "File mã nguồn vượt quá 2 MB."
        return True, p.resolve(), ""
    except OSError as exc:
        return False, None, str(exc)


# ---------------------------------------------------------------------------
# Core 3-Tier Standalone Judging Engine
# ---------------------------------------------------------------------------
def execute_judge(payload: dict[str, Any]) -> dict[str, Any]:
    t_start = time.perf_counter()
    ensure_data_layout(clean_tmp=False)

    gpp_info = detect_gpp()
    if not gpp_info["available"]:
        return {
            "ok": False,
            "verdict": "NO_COMPILER",
            "compilerError": gpp_info["guide"],
            "gppAvailable": False,
        }
    gpp = gpp_info["path"]
    env = make_gpp_env(gpp)

    # Resolve source code (inline or localFilePath)
    source_code = payload.get("sourceCode") or payload.get("code") or ""
    local_file_path = payload.get("localFilePath") or ""
    if local_file_path and not source_code:
        ok_p, resolved, err_p = validate_local_cpp_path(local_file_path)
        if not ok_p or not resolved:
            return {"ok": False, "verdict": "INVALID_FILE", "error": err_p}
        source_code = resolved.read_text(encoding="utf-8", errors="replace")
    if not str(source_code).strip():
        return {"ok": False, "verdict": "EMPTY_CODE", "error": "Chưa có mã nguồn C++ để chấm."}

    pid = _safe_pid(payload.get("problemId") or payload.get("slug") or "TASK")
    pack = load_problem_pack(pid)
    meta = pack["meta"]

    # Allow payload overrides
    io_mode = payload.get("ioMode") or meta["ioMode"] or "stdio"
    input_file = payload.get("inputFile") or meta["inputFile"] or (f"{payload.get('fileBase', '')}.INP" if payload.get("fileBase") else "")
    output_file = payload.get("outputFile") or meta["outputFile"] or (f"{payload.get('fileBase', '')}.OUT" if payload.get("fileBase") else "")
    time_limit_ms = int(payload.get("timeLimitMs") or meta["timeLimitMs"] or 1000)
    memory_limit_mb = int(payload.get("memoryLimitMb") or meta["memoryLimitMb"] or 256)
    checker_mode = payload.get("checkerMode") or meta["checkerMode"] or "token"
    mode = (payload.get("mode") or "quick").lower()  # quick | stress | full
    stress_rounds = int(payload.get("stressRounds") or (50 if mode == "stress" else 15))
    seed_only = bool(payload.get("seedOnly", True))
    archetype = payload.get("archetype") or meta["archetype"] or "custom_template"

    samples = payload.get("samples") if isinstance(payload.get("samples"), list) and payload.get("samples") else pack["samples"]
    gen_code = payload.get("genCode") or payload.get("genCpp") or pack["genCode"]
    brute_code = payload.get("bruteCode") or payload.get("bruteCpp") or pack["bruteCode"]
    checker_code = payload.get("checkerCode") or payload.get("checkerCpp") or pack["checkerCode"]

    # If user picked a different archetype explicitly and didn't pass custom genCode
    if payload.get("archetype") and not payload.get("genCode") and not payload.get("genCpp") and pack["source"] in ("archetype", "none"):
        tpl = TEMPLATES_DIR / f"{archetype}.cpp"
        if tpl.exists():
            gen_code = tpl.read_text(encoding="utf-8", errors="replace")

    subtasks_spec = payload.get("subtasks") if isinstance(payload.get("subtasks"), list) and payload.get("subtasks") else meta["subtasks"]
    max_brute_sub = int(meta.get("maxBruteSubtask", 1 if brute_code.strip() else 0))
    if brute_code.strip() and max_brute_sub < 1:
        max_brute_sub = 1

    with JUDGE_LOCK:
        job_dir = TMP_RUN_DIR / f"job_{uuid.uuid4().hex[:10]}"
        job_dir.mkdir(parents=True, exist_ok=True)
        try:
            # 1. Compile user main.cpp (always fresh inside job_dir, wiped in finally)
            ok_m, main_exe, ce_msg = compile_cpp_cached(
                source_code, gpp, env, out_path=job_dir / "main.exe", use_cache=False, extra_stack=True
            )
            if not ok_m or not main_exe:
                return {
                    "ok": True,
                    "problemId": pid,
                    "tier": pack["source"],
                    "verdict": "CE",
                    "verifiedScore": 0,
                    "totalPoints": 100,
                    "compilerError": ce_msg,
                    "sampleGate": {"passed": 0, "total": len(samples), "results": []},
                    "subtasks": [],
                    "elapsedMs": int((time.perf_counter() - t_start) * 1000),
                    "seedOnly": seed_only,
                }

            # Compile optional checker.cpp (cached)
            checker_exe: Path | None = None
            if checker_code.strip():
                ok_c, c_exe, _ = compile_cpp_cached(checker_code, gpp, env, use_cache=True)
                if ok_c:
                    checker_exe = c_exe

            # ---------------------------------------------------------------
            # TIER 1: Sample Gate
            # ---------------------------------------------------------------
            sample_results: list[dict[str, Any]] = []
            sample_passed = 0
            first_failure: dict[str, Any] | None = None

            for idx_s, sp in enumerate(samples, start=1):
                s_in = str(sp.get("input") or "")
                s_exp = str(sp.get("expected") or "")
                res = run_solution(
                    main_exe,
                    s_in.encode("utf-8"),
                    job_dir,
                    io_mode,
                    input_file,
                    output_file,
                    time_limit_ms,
                    memory_limit_mb,
                    env,
                )
                if res["timedOut"]:
                    sv, detail = "TLE", f"Quá thời gian ({time_limit_ms} ms)"
                elif res["mle"]:
                    sv, detail = "MLE", f"Vượt bộ nhớ ({res['peakMemoryMb']} MB > {memory_limit_mb} MB)"
                elif res["ole"]:
                    sv, detail = "RTE", "Output vượt quá 64 MB"
                elif res["returncode"] != 0:
                    sv, detail = "RTE", f"Exit code {res['returncode']}"
                elif res["missingOutputFile"]:
                    sv, detail = "WA", f"Không thấy file output {output_file} (kiểm tra freopen)"
                else:
                    matched, diff_msg = compare_outputs(
                        s_exp, res["actualText"], checker_mode, 1e-6, checker_exe, s_in.encode("utf-8"), job_dir, env
                    )
                    sv = "AC" if matched else "WA"
                    detail = "" if matched else diff_msg

                if sv == "AC":
                    sample_passed += 1
                elif first_failure is None:
                    hack_paths = save_latest_hack(pid, s_in.encode("utf-8"), s_exp, res["actualText"])
                    first_failure = {
                        "stage": "sample",
                        "testName": f"Sample #{idx_s}",
                        "verdict": sv,
                        "detail": detail,
                        "timeMs": res["timeMs"],
                        "inputPreview": _preview(s_in),
                        "expectedPreview": _preview(s_exp),
                        "actualPreview": _preview(res["actualText"]),
                        **hack_paths,
                    }
                sample_results.append({
                    "index": idx_s,
                    "verdict": sv,
                    "timeMs": res["timeMs"],
                    "peakMemoryMb": res["peakMemoryMb"],
                    "detail": detail,
                })

            # Compile gen.cpp & optional brute.cpp (cached!)
            gen_exe: Path | None = None
            brute_exe: Path | None = None
            gen_hash = hashlib.sha256(gen_code.encode("utf-8")).hexdigest()[:12] if gen_code.strip() else ""
            if gen_code.strip():
                ok_g, g_exe, _ = compile_cpp_cached(gen_code, gpp, env, use_cache=True)
                if ok_g:
                    gen_exe = g_exe
            if brute_code.strip():
                ok_b, b_exe, _ = compile_cpp_cached(brute_code, gpp, env, use_cache=True, extra_stack=True)
                if ok_b:
                    brute_exe = b_exe

            # ---------------------------------------------------------------
            # TIER 2 (Bank/Local Oracle) & TIER 3 (Archetype Auto-Gen PERF OK)
            # ---------------------------------------------------------------
            subtask_reports: list[dict[str, Any]] = []
            verified_score = 0
            perf_score = 0
            total_points = sum(int(s.get("points", 0)) for s in subtasks_spec) or 100
            overall_verdict = "AC" if (samples and sample_passed == len(samples)) else ("WA" if samples else "PERF OK")
            if first_failure:
                overall_verdict = first_failure["verdict"]

            last_seed_info: dict[str, Any] | None = None

            if gen_exe is not None:
                if mode == "stress" and brute_exe is not None:
                    # Stress-test mode: run up to stressRounds on Sub1, stop on first failure
                    passed_cnt = 0
                    max_ms = 0
                    sub_verdict = "AC"
                    fail_seed = None
                    for r_idx in range(1, max(1, min(stress_rounds, 200)) + 1):
                        seed = 2000 + r_idx
                        gr = run_binary(gen_exe, ["--sub", "1", "--seed", str(seed)], cwd=job_dir, timeout_ms=5000, env=env)
                        if gr["returncode"] != 0 or not gr["stdout"]:
                            continue
                        br = run_binary(brute_exe, stdin_bytes=gr["stdout"], cwd=job_dir, timeout_ms=8000, env=env)
                        if br["returncode"] != 0:
                            continue
                        exp_txt = br["stdout"].decode("utf-8", errors="replace")
                        mr = run_solution(
                            main_exe, gr["stdout"], job_dir, io_mode, input_file, output_file, time_limit_ms, memory_limit_mb, env
                        )
                        max_ms = max(max_ms, mr["timeMs"])
                        if mr["timedOut"]:
                            tv, td = "TLE", f"Quá thời gian ({time_limit_ms} ms)"
                        elif mr["mle"]:
                            tv, td = "MLE", f"Vượt bộ nhớ ({mr['peakMemoryMb']} MB)"
                        elif mr["returncode"] != 0:
                            tv, td = "RTE", f"Exit code {mr['returncode']}"
                        else:
                            ok_cmp, td = compare_outputs(
                                exp_txt, mr["actualText"], checker_mode, 1e-6, checker_exe, gr["stdout"], job_dir, env
                            )
                            tv = "AC" if ok_cmp else "WA"
                        if tv == "AC":
                            passed_cnt += 1
                        else:
                            sub_verdict = tv
                            fail_seed = seed
                            hack_paths = save_latest_hack(pid, gr["stdout"], exp_txt, mr["actualText"])
                            last_seed_info = {
                                "seed": seed,
                                "subtaskId": 1,
                                "mode": "stress",
                                "archetype": archetype,
                                "generatorHash": gen_hash,
                                "verdict": tv,
                                "timeMs": mr["timeMs"],
                                "timestamp": datetime.datetime.now().isoformat(timespec="seconds"),
                            }
                            record_seed(pid, last_seed_info)
                            if first_failure is None:
                                first_failure = {
                                    "stage": "stress",
                                    "testName": f"Stress #{r_idx} (seed={seed})",
                                    "seed": seed,
                                    "subtaskId": 1,
                                    "verdict": tv,
                                    "detail": td,
                                    "timeMs": mr["timeMs"],
                                    "inputPreview": _preview(gr["stdout"].decode("utf-8", errors="replace")),
                                    "expectedPreview": _preview(exp_txt),
                                    "actualPreview": _preview(mr["actualText"]),
                                    **hack_paths,
                                }
                            break

                    if sub_verdict == "AC":
                        verified_score = total_points
                    subtask_reports.append({
                        "id": 1,
                        "name": f"Stress Test ({passed_cnt}/{stress_rounds} test)",
                        "points": total_points,
                        "earnedPoints": total_points if sub_verdict == "AC" else 0,
                        "verdict": sub_verdict,
                        "passedTests": passed_cnt,
                        "totalTests": stress_rounds,
                        "maxTimeMs": max_ms,
                        "timeLimitMs": time_limit_ms,
                        "hasOracle": True,
                        "seed": fail_seed or 2001,
                    })
                    if sub_verdict != "AC" and overall_verdict in ("AC", "PERF OK"):
                        overall_verdict = sub_verdict
                else:
                    # Standard Subtask Matrix (quick or full)
                    for sub_idx, sub in enumerate(subtasks_spec, start=1):
                        sid = _parse_sub_id(sub.get("id"), sub_idx)
                        sname = str(sub.get("name") or f"Sub{sid}")
                        pts = int(sub.get("points", 0))
                        base_cnt = int(sub.get("testCount", 4))
                        t_cnt = min(base_cnt, 3) if mode == "quick" else max(base_cnt, 4)
                        use_oracle = (brute_exe is not None) and (sid <= max_brute_sub)

                        passed_t = 0
                        max_ms = 0
                        sub_verdict = "AC" if use_oracle else "PERF OK"
                        sub_seed = sid * 100 + 1

                        for k in range(t_cnt):
                            seed = sid * 100 + k + 1
                            gen_args = ["--sub", str(sid), "--seed", str(seed)]
                            if mode == "full" and k == t_cnt - 1:
                                gen_args.extend(["--corner", "1"])
                            gr = run_binary(gen_exe, gen_args, cwd=job_dir, timeout_ms=8000, env=env)
                            if gr["returncode"] != 0 or not gr["stdout"]:
                                continue
                            exp_txt = ""
                            if use_oracle and brute_exe is not None:
                                br = run_binary(brute_exe, stdin_bytes=gr["stdout"], cwd=job_dir, timeout_ms=10000, env=env)
                                if br["returncode"] != 0:
                                    use_oracle = False
                                else:
                                    exp_txt = br["stdout"].decode("utf-8", errors="replace")

                            mr = run_solution(
                                main_exe, gr["stdout"], job_dir, io_mode, input_file, output_file, time_limit_ms, memory_limit_mb, env
                            )
                            max_ms = max(max_ms, mr["timeMs"])

                            if mr["timedOut"]:
                                tv, td = "TLE", f"Quá thời gian ({time_limit_ms} ms)"
                            elif mr["mle"]:
                                tv, td = "MLE", f"Vượt bộ nhớ ({mr['peakMemoryMb']} MB > {memory_limit_mb} MB)"
                            elif mr["ole"]:
                                tv, td = "RTE", "Output vượt quá 64 MB"
                            elif mr["returncode"] != 0:
                                tv, td = "RTE", f"Exit code {mr['returncode']}"
                            elif mr["missingOutputFile"]:
                                tv, td = "WA", f"Không thấy file output {output_file}"
                            elif use_oracle:
                                ok_cmp, td = compare_outputs(
                                    exp_txt, mr["actualText"], checker_mode, 1e-6, checker_exe, gr["stdout"], job_dir, env
                                )
                                tv = "AC" if ok_cmp else "WA"
                            else:
                                # Tier 3 / perf-only: honest PERF OK (detect NaN/Inf/empty crash)
                                txt_up = mr["actualText"].strip().lower()
                                if "nan" in txt_up.split() or "inf" in txt_up.split():
                                    tv, td = "WA", "Output chứa NaN/Inf"
                                else:
                                    tv, td = "PERF OK", ""

                            if tv in ("AC", "PERF OK"):
                                passed_t += 1
                            else:
                                sub_verdict = tv
                                sub_seed = seed
                                hack_paths = save_latest_hack(pid, gr["stdout"], exp_txt, mr["actualText"])
                                last_seed_info = {
                                    "seed": seed,
                                    "subtaskId": sid,
                                    "mode": mode,
                                    "archetype": archetype,
                                    "generatorHash": gen_hash,
                                    "verdict": tv,
                                    "timeMs": mr["timeMs"],
                                    "timestamp": datetime.datetime.now().isoformat(timespec="seconds"),
                                }
                                record_seed(pid, last_seed_info)
                                if first_failure is None:
                                    first_failure = {
                                        "stage": f"sub{sid}",
                                        "testName": f"{sname} #{k + 1} (seed={seed})",
                                        "seed": seed,
                                        "subtaskId": sid,
                                        "verdict": tv,
                                        "detail": td,
                                        "timeMs": mr["timeMs"],
                                        "inputPreview": _preview(gr["stdout"].decode("utf-8", errors="replace")),
                                        "expectedPreview": _preview(exp_txt) if use_oracle else "(Subtask Perf-Only — không có brute oracle)",
                                        "actualPreview": _preview(mr["actualText"]),
                                        **hack_paths,
                                    }
                                break

                        earned = pts if sub_verdict == "AC" else 0
                        if sub_verdict == "AC":
                            verified_score += pts
                        elif sub_verdict == "PERF OK":
                            perf_score += pts
                        elif overall_verdict in ("AC", "PERF OK"):
                            overall_verdict = sub_verdict

                        subtask_reports.append({
                            "id": sid,
                            "name": sname,
                            "points": pts,
                            "earnedPoints": earned,
                            "verdict": sub_verdict,
                            "passedTests": passed_t,
                            "totalTests": t_cnt,
                            "maxTimeMs": max_ms,
                            "timeLimitMs": time_limit_ms,
                            "hasOracle": use_oracle,
                            "seed": sub_seed,
                        })

                    # Record latest seed summary for reproducibility
                    if last_seed_info is None and subtask_reports:
                        record_seed(pid, {
                            "seed": subtask_reports[0]["seed"],
                            "subtaskId": subtask_reports[0]["id"],
                            "mode": mode,
                            "archetype": archetype,
                            "generatorHash": gen_hash,
                            "verdict": overall_verdict,
                            "timeMs": max(s["maxTimeMs"] for s in subtask_reports),
                            "timestamp": datetime.datetime.now().isoformat(timespec="seconds"),
                        })

            if overall_verdict == "AC" and not brute_exe and perf_score > 0:
                overall_verdict = "PERF OK"

            return {
                "ok": True,
                "problemId": pid,
                "tier": pack["source"],
                "hasOracle": bool(brute_exe),
                "verdict": overall_verdict,
                "verifiedScore": verified_score,
                "perfScore": perf_score,
                "totalPoints": total_points,
                "ioMode": io_mode,
                "inputFile": input_file,
                "outputFile": output_file,
                "timeLimitMs": time_limit_ms,
                "memoryLimitMb": memory_limit_mb,
                "sampleGate": {
                    "passed": sample_passed,
                    "total": len(samples),
                    "results": sample_results,
                },
                "subtasks": subtask_reports,
                "firstFailure": first_failure,
                "compilerError": "",
                "seedOnly": seed_only,
                "cacheHit": True,
                "elapsedMs": int((time.perf_counter() - t_start) * 1000),
            }
        finally:
            shutil.rmtree(job_dir, ignore_errors=True)
            enforce_lru_cache(CACHE_DIR, MAX_CACHE_MB, MAX_AGE_DAYS)


def replay_seed(payload: dict[str, Any]) -> dict[str, Any]:
    """Regenerate exact .inp / expected / actual from a tiny saved seed record."""
    gpp_info = detect_gpp()
    if not gpp_info["available"]:
        return {"ok": False, "error": gpp_info["guide"]}
    gpp = gpp_info["path"]
    env = make_gpp_env(gpp)

    pid = _safe_pid(payload.get("problemId") or "TASK")
    seed = int(payload.get("seed") or 101)
    subtask_id = int(payload.get("subtaskId") or 1)
    pack = load_problem_pack(pid)
    gen_code = payload.get("genCode") or pack["genCode"]
    brute_code = payload.get("bruteCode") or pack["bruteCode"]
    source_code = payload.get("sourceCode") or payload.get("code") or ""
    if payload.get("localFilePath") and not source_code:
        ok_p, resolved, _ = validate_local_cpp_path(payload["localFilePath"])
        if ok_p and resolved:
            source_code = resolved.read_text(encoding="utf-8", errors="replace")

    with JUDGE_LOCK:
        job_dir = TMP_RUN_DIR / f"replay_{uuid.uuid4().hex[:8]}"
        job_dir.mkdir(parents=True, exist_ok=True)
        try:
            ok_g, gen_exe, err_g = compile_cpp_cached(gen_code, gpp, env, use_cache=True)
            if not ok_g or not gen_exe:
                return {"ok": False, "error": f"Lỗi biên dịch gen.cpp: {err_g}"}

            gr = run_binary(gen_exe, ["--sub", str(subtask_id), "--seed", str(seed)], cwd=job_dir, timeout_ms=8000, env=env)
            if gr["returncode"] != 0:
                return {"ok": False, "error": f"gen.cpp lỗi (rc={gr['returncode']})"}
            inp_bytes = gr["stdout"]

            exp_txt = ""
            if brute_code.strip():
                ok_b, brute_exe, _ = compile_cpp_cached(brute_code, gpp, env, use_cache=True, extra_stack=True)
                if ok_b and brute_exe:
                    br = run_binary(brute_exe, stdin_bytes=inp_bytes, cwd=job_dir, timeout_ms=10000, env=env)
                    if br["returncode"] == 0:
                        exp_txt = br["stdout"].decode("utf-8", errors="replace")

            act_txt = ""
            if source_code.strip():
                ok_m, main_exe, _ = compile_cpp_cached(
                    source_code, gpp, env, out_path=job_dir / "main.exe", use_cache=False, extra_stack=True
                )
                if ok_m and main_exe:
                    meta = pack["meta"]
                    mr = run_solution(
                        main_exe, inp_bytes, job_dir,
                        meta["ioMode"], meta["inputFile"], meta["outputFile"],
                        meta["timeLimitMs"], meta["memoryLimitMb"], env,
                    )
                    act_txt = mr["actualText"]

            hack_paths = save_latest_hack(pid, inp_bytes, exp_txt, act_txt)
            return {
                "ok": True,
                "problemId": pid,
                "seed": seed,
                "subtaskId": subtask_id,
                "inputPreview": _preview(inp_bytes.decode("utf-8", errors="replace"), 2500),
                "expectedPreview": _preview(exp_txt, 1500),
                "actualPreview": _preview(act_txt, 1500),
                **hack_paths,
            }
        finally:
            shutil.rmtree(job_dir, ignore_errors=True)


# ---------------------------------------------------------------------------
# Watch Mode (Auto-Judge on Ctrl+S)
# ---------------------------------------------------------------------------
class FileWatcher:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self.active = False
        self.file_path = ""
        self.problem_id = ""
        self.judge_payload: dict[str, Any] = {}
        self.last_mtime = 0.0
        self.revision = 0
        self.last_report: dict[str, Any] | None = None
        self.last_error = ""
        self._stop_ev = threading.Event()
        self._thread: threading.Thread | None = None

    def start(self, file_path: str, payload: dict[str, Any]) -> dict[str, Any]:
        ok, resolved, err = validate_local_cpp_path(file_path)
        if not ok or not resolved:
            return {"ok": False, "error": err}
        self.stop()
        with self._lock:
            self.active = True
            self.file_path = str(resolved)
            self.problem_id = _safe_pid(payload.get("problemId") or "TASK")
            self.judge_payload = dict(payload)
            self.judge_payload["localFilePath"] = str(resolved)
            self.judge_payload.pop("sourceCode", None)
            self.judge_payload.pop("code", None)
            self.last_mtime = resolved.stat().st_mtime
            self.last_error = ""
            self._stop_ev.clear()
            self._thread = threading.Thread(target=self._loop, daemon=True)
            self._thread.start()
        return self.status()

    def stop(self) -> dict[str, Any]:
        self._stop_ev.set()
        t = self._thread
        if t and t.is_alive():
            t.join(timeout=2)
        with self._lock:
            self.active = False
            self._thread = None
        return self.status()

    def _loop(self) -> None:
        while not self._stop_ev.is_set():
            time.sleep(0.5)
            with self._lock:
                if not self.active or not self.file_path:
                    break
                fp = Path(self.file_path)
                prev = self.last_mtime
                payload = dict(self.judge_payload)
            try:
                if not fp.exists():
                    continue
                cur = fp.stat().st_mtime
                if cur > prev + 1e-6:
                    time.sleep(0.12)  # debounce IDE write flush
                    report = execute_judge(payload)
                    with self._lock:
                        self.last_mtime = fp.stat().st_mtime
                        self.revision += 1
                        self.last_report = report
                        self.last_error = ""
            except Exception as exc:
                with self._lock:
                    self.last_error = str(exc)

    def status(self) -> dict[str, Any]:
        with self._lock:
            return {
                "ok": True,
                "active": self.active,
                "filePath": self.file_path,
                "problemId": self.problem_id,
                "lastMtime": self.last_mtime,
                "revision": self.revision,
                "lastReport": self.last_report,
                "lastError": self.last_error,
            }


WATCHER = FileWatcher()


# ---------------------------------------------------------------------------
# Native Windows File Picker & Themis Export
# ---------------------------------------------------------------------------
def pick_cpp_file_windows() -> dict[str, Any]:
    if sys.platform != "win32":
        return {"ok": False, "error": "Chỉ hỗ trợ hộp thoại chọn file trên Windows."}
    ensure_data_layout(clean_tmp=False)
    init_dir = str(MY_CODE_DIR).replace("'", "''")
    ps_script = (
        "Add-Type -AssemblyName System.Windows.Forms; "
        "$d = New-Object System.Windows.Forms.OpenFileDialog; "
        f"$d.InitialDirectory = '{init_dir}'; "
        "$d.Filter = 'C++ Source (*.cpp;*.cc;*.cxx)|*.cpp;*.cc;*.cxx|All files (*.*)|*.*'; "
        "$d.Title = 'Chon file C++17 de cham bang AlgoPath Local Judge'; "
        "if ($d.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { Write-Output $d.FileName }"
    )
    try:
        r = subprocess.run(
            ["powershell", "-NoProfile", "-STA", "-Command", ps_script],
            capture_output=True,
            text=True,
            timeout=120,
            encoding="utf-8",
            errors="replace",
        )
        chosen = (r.stdout or "").strip()
        if not chosen:
            return {"ok": True, "cancelled": True, "path": ""}
        return {"ok": True, "cancelled": False, "path": chosen}
    except Exception as exc:
        return {"ok": False, "error": str(exc)}


def export_themis_pack(payload: dict[str, Any]) -> dict[str, Any]:
    gpp_info = detect_gpp()
    if not gpp_info["available"]:
        return {"ok": False, "error": gpp_info["guide"]}
    gpp = gpp_info["path"]
    env = make_gpp_env(gpp)

    pid = _safe_pid(payload.get("problemId") or "TASK")
    tests_per_sub = max(1, min(int(payload.get("testsPerSub") or 3), 15))
    as_zip = bool(payload.get("zip", True))
    pack = load_problem_pack(pid)
    meta = pack["meta"]
    gen_code = payload.get("genCode") or pack["genCode"]
    brute_code = payload.get("bruteCode") or pack["bruteCode"]
    if not gen_code.strip() or not brute_code.strip():
        return {"ok": False, "error": "Cần đủ cả gen.cpp và brute.cpp để xuất gói Themis có đáp án chuẩn."}

    code = (meta.get("inputFile") or "").split(".")[0] or pid.upper()
    inp_name = meta.get("inputFile") or f"{code}.INP"
    out_name = meta.get("outputFile") or f"{code}.OUT"

    ensure_data_layout(clean_tmp=False)
    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")

    with JUDGE_LOCK:
        job_dir = TMP_RUN_DIR / f"themis_{uuid.uuid4().hex[:8]}"
        job_dir.mkdir(parents=True, exist_ok=True)
        try:
            ok_g, gen_exe, err_g = compile_cpp_cached(gen_code, gpp, env, use_cache=True)
            if not ok_g or not gen_exe:
                return {"ok": False, "error": f"Biên dịch gen.cpp lỗi: {err_g}"}
            ok_b, brute_exe, err_b = compile_cpp_cached(brute_code, gpp, env, use_cache=True, extra_stack=True)
            if not ok_b or not brute_exe:
                return {"ok": False, "error": f"Biên dịch brute.cpp lỗi: {err_b}"}

            max_brute = max(1, int(meta.get("maxBruteSubtask", 1)))
            subtasks = meta.get("subtasks") or [{"id": 1}]
            generated_pairs: list[tuple[str, bytes, bytes]] = []
            idx = 0
            for sub_idx, sub in enumerate(subtasks, start=1):
                sid = _parse_sub_id(sub.get("id"), sub_idx)
                if sid > max_brute:
                    continue
                for k in range(tests_per_sub):
                    idx += 1
                    seed = sid * 1000 + k + 1
                    gr = run_binary(gen_exe, ["--sub", str(sid), "--seed", str(seed)], cwd=job_dir, timeout_ms=10000, env=env)
                    if gr["returncode"] != 0 or not gr["stdout"]:
                        continue
                    br = run_binary(brute_exe, stdin_bytes=gr["stdout"], cwd=job_dir, timeout_ms=10000, env=env)
                    if br["returncode"] != 0:
                        continue
                    generated_pairs.append((f"{code}/Test{idx:02d}", gr["stdout"], br["stdout"]))

            if not generated_pairs:
                return {"ok": False, "error": "Không sinh được test Themis hợp lệ nào."}

            if as_zip:
                out_path = THEMIS_EXPORT_DIR / f"{pid}_themis_{stamp}.zip"
                with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
                    for folder, ib, ob in generated_pairs:
                        zf.writestr(f"{folder}/{inp_name}", ib)
                        zf.writestr(f"{folder}/{out_name}", ob)
                return {
                    "ok": True,
                    "zip": True,
                    "exportPath": str(out_path),
                    "testCount": len(generated_pairs),
                    "sizeBytes": out_path.stat().st_size,
                }
            else:
                out_dir = THEMIS_EXPORT_DIR / f"{pid}_{stamp}"
                for folder, ib, ob in generated_pairs:
                    tdir = out_dir / folder
                    tdir.mkdir(parents=True, exist_ok=True)
                    (tdir / inp_name).write_bytes(ib)
                    (tdir / out_name).write_bytes(ob)
                return {
                    "ok": True,
                    "zip": False,
                    "exportPath": str(out_dir),
                    "testCount": len(generated_pairs),
                }
        finally:
            shutil.rmtree(job_dir, ignore_errors=True)


# ---------------------------------------------------------------------------
# HTTP Server Handler (Strict CORS + Chromium PNA + Optional --serve-web)
# ---------------------------------------------------------------------------
class JudgeHTTPHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt: str, *args: Any) -> None:
        return  # quiet clean console

    def _cors_headers(self) -> None:
        origin = self.headers.get("Origin", "")
        if origin and ALLOWED_ORIGIN_RE.match(origin):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Private-Network", "true")

    def _send_json(self, code: int, data: dict[str, Any]) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self._cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0:
            return {}
        if length > MAX_REQUEST_BYTES:
            raise ValueError("Payload vượt quá 10 MB.")
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self._cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _serve_static_file(self, rel_path: str) -> bool:
        if not _SERVE_WEB or not DIST_DIR.exists():
            return False
        clean = rel_path.lstrip("/")
        if not clean or clean == "app" or clean == "app/":
            target = DIST_DIR / "index.html"
        elif clean.startswith("app/"):
            sub = clean[4:]
            cand = (DIST_DIR / sub).resolve()
            if str(cand).startswith(str(DIST_DIR.resolve())) and cand.is_file():
                target = cand
            else:
                target = DIST_DIR / "index.html"
        else:
            cand = (DIST_DIR / clean).resolve()
            if not str(cand).startswith(str(DIST_DIR.resolve())) or not cand.is_file():
                return False
            target = cand

        if not target.is_file():
            return False
        ctype, _ = mimetypes.guess_type(str(target))
        data = target.read_bytes()
        self.send_response(200)
        self._cors_headers()
        self.send_header("Content-Type", ctype or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)
        return True

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/health":
            gpp = detect_gpp()
            st = get_storage_status()
            self._send_json(200, {
                "ok": True,
                "status": "ready" if gpp["available"] else "missing_compiler",
                "gpp_available": gpp["available"],
                "gpp_path": gpp["path"],
                "gcc_version": gpp["version"],
                "gpp_guide": gpp["guide"],
                "data_dir": str(DATA_DIR),
                "bank_count": len(list_bank_ids()),
                "local_count": len(list_local_test_ids()),
                "cache_mb": st["cacheMb"],
                "max_cache_mb": MAX_CACHE_MB,
                "serve_web": _SERVE_WEB,
            })
            return

        if path == "/storage/status":
            self._send_json(200, {"ok": True, **get_storage_status()})
            return

        if path == "/bank/status":
            self._send_json(200, {
                "ok": True,
                "bankIds": list_bank_ids(),
                "localIds": list_local_test_ids(),
                "bankCount": len(list_bank_ids()),
                "localCount": len(list_local_test_ids()),
            })
            return

        if path.startswith("/bank/problem/"):
            pid = unquote(path[len("/bank/problem/"):]).strip("/")
            pack = load_problem_pack(pid)
            self._send_json(200, {"ok": True, **pack})
            return

        if path == "/watch/status":
            self._send_json(200, WATCHER.status())
            return

        if path == "/watch-status":
            qs = parse_qs(parsed.query)
            raw_p = (qs.get("path") or [""])[0]
            ok, resolved, err = validate_local_cpp_path(raw_p)
            if not ok or not resolved:
                self._send_json(200, {"ok": False, "error": err})
                return
            st = resolved.stat()
            self._send_json(200, {
                "ok": True,
                "path": str(resolved),
                "mtime": st.st_mtime,
                "size": st.st_size,
            })
            return

        if self._serve_static_file(path):
            return

        self._send_json(404, {"ok": False, "error": f"Endpoint không tồn tại: {path}"})

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        try:
            payload = self._read_json()
        except Exception as exc:
            self._send_json(400, {"ok": False, "error": f"JSON không hợp lệ: {exc}"})
            return

        try:
            if path == "/judge":
                self._send_json(200, execute_judge(payload))
                return

            if path == "/replay-seed":
                self._send_json(200, replay_seed(payload))
                return

            if path == "/bank/save":
                pid = _safe_pid(payload.get("problemId") or "")
                if not pid or pid == "TASK":
                    self._send_json(400, {"ok": False, "error": "Thiếu problemId hợp lệ."})
                    return
                ensure_data_layout(clean_tmp=False)
                dest = LOCAL_TESTS_DIR / pid
                dest.mkdir(parents=True, exist_ok=True)
                if "genCode" in payload and str(payload["genCode"]).strip():
                    (dest / "gen.cpp").write_text(str(payload["genCode"]), encoding="utf-8")
                if "bruteCode" in payload and str(payload["bruteCode"]).strip():
                    (dest / "brute.cpp").write_text(str(payload["bruteCode"]), encoding="utf-8")
                if "checkerCode" in payload and str(payload["checkerCode"]).strip():
                    (dest / "checker.cpp").write_text(str(payload["checkerCode"]), encoding="utf-8")
                existing_meta = load_problem_pack(pid)["meta"]
                meta_update = payload.get("meta") if isinstance(payload.get("meta"), dict) else {}
                merged_meta = {**existing_meta, **meta_update, "problemId": pid, "verifiedAt": datetime.date.today().isoformat()}
                (dest / "meta.json").write_text(json.dumps(merged_meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                self._send_json(200, {"ok": True, "problemId": pid, "savedDir": str(dest)})
                return

            if path == "/dialog/pick-cpp":
                self._send_json(200, pick_cpp_file_windows())
                return

            if path == "/watch/start":
                fp = str(payload.get("localFilePath") or payload.get("filePath") or "")
                self._send_json(200, WATCHER.start(fp, payload))
                return

            if path == "/watch/stop":
                self._send_json(200, WATCHER.stop())
                return

            if path == "/export/themis":
                self._send_json(200, export_themis_pack(payload))
                return

            if path == "/open-file":
                raw_target = str(payload.get("path") or "").strip()
                if not raw_target:
                    self._send_json(400, {"ok": False, "error": "Thiếu đường dẫn path."})
                    return
                target = Path(raw_target).resolve()
                root_res = DATA_DIR.resolve()
                if not str(target).lower().startswith(str(root_res).lower()):
                    self._send_json(403, {"ok": False, "error": f"Chỉ cho phép mở file bên trong {DATA_DIR}."})
                    return
                if not target.exists():
                    self._send_json(404, {"ok": False, "error": f"Không tồn tại: {target}"})
                    return
                if sys.platform == "win32":
                    os.startfile(str(target))  # type: ignore[attr-defined]
                self._send_json(200, {"ok": True, "opened": str(target)})
                return

            if path == "/cache/clear":
                with JUDGE_LOCK:
                    for sub in (COMPILED_CACHE_DIR, RUNS_CACHE_DIR, HACKS_CACHE_DIR, TMP_RUN_DIR):
                        if sub.exists():
                            for child in sub.iterdir():
                                shutil.rmtree(child, ignore_errors=True) if child.is_dir() else child.unlink(missing_ok=True)
                    ensure_data_layout(clean_tmp=False)
                self._send_json(200, {"ok": True, "storage": get_storage_status()})
                return

            self._send_json(404, {"ok": False, "error": f"Endpoint POST không tồn tại: {path}"})
        except Exception as exc:
            self._send_json(500, {"ok": False, "error": str(exc)})


def serve(port: int, serve_web: bool) -> int:
    global _SERVE_WEB
    _SERVE_WEB = serve_web
    ensure_data_layout(clean_tmp=True)
    enforce_lru_cache(CACHE_DIR, MAX_CACHE_MB, MAX_AGE_DAYS)

    gpp = detect_gpp()
    st = get_storage_status()
    bank_n = len(list_bank_ids())
    local_n = len(list_local_test_ids())

    print("=" * 64)
    print("  AlgoPath HSG - Standalone Local C++17 Companion Judge")
    print("=" * 64)
    if gpp["available"]:
        print(f"  [OK] Trình biên dịch : {gpp['version']}")
        print(f"       Đường dẫn       : {gpp['path']}")
    else:
        print(f"  [!]  Thiếu g++       : {gpp['guide']}")
    print(f"  [OK] Kho đề độc lập  : {bank_n} bài (judge_bank) + {local_n} bài (local_tests)")
    print(f"  [OK] Thư mục dữ liệu : {DATA_DIR} (Cache: {st['cacheMb']} / {MAX_CACHE_MB} MB)")
    print(f"  [OK] Bridge endpoint : http://127.0.0.1:{port}")
    print("  [OK] Web Online      : https://algopath-hsg.vercel.app")
    if serve_web:
        print(f"  [OK] Web Offline     : http://127.0.0.1:{port}/app/")
    else:
        print("  [i]  Mẹo Offline     : Chạy 'tools\\start_judge.bat --offline' khi mất mạng")
    print("=" * 64)
    print("  Nhấn Ctrl+C để dừng Local Bridge.")

    server = ThreadingHTTPServer(("127.0.0.1", port), JudgeHTTPHandler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[local_judge] Đã dừng server an toàn.")
    finally:
        WATCHER.stop()
        server.server_close()
    return 0


def main() -> int:
    global _CLI_GPP_OVERRIDE
    ap = argparse.ArgumentParser(description="AlgoPath HSG Local C++17 Companion Judge")
    ap.add_argument("--serve", action="store_true", help="Chạy HTTP bridge tại 127.0.0.1:<port>")
    ap.add_argument("--serve-web", action="store_true", help="Phục vụ bản web offline từ dist/ tại /app/")
    ap.add_argument("--port", type=int, default=8787, help="Cổng lắng nghe (mặc định 8787)")
    ap.add_argument("--gpp", help="Đường dẫn g++.exe tùy chọn")
    args = ap.parse_args()

    if args.gpp:
        _CLI_GPP_OVERRIDE = args.gpp

    if args.serve or args.serve_web:
        return serve(args.port, args.serve_web)

    ap.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
