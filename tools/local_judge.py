#!/usr/bin/env python3
"""
AlgoPath HSG - Local C++17 Companion Bridge & Cached Subtask Judge (Zero-dependency Python 3)

Modes:
  1. Localhost Bridge mode (works with https://algopath-hsg.vercel.app & http://localhost:*):
     python tools/local_judge.py --serve --port 8787
  2. CLI task.json mode:
     python tools/local_judge.py --task task.json --main main.cpp [--out report.json]
  3. CLI pack directory mode:
     python tools/local_judge.py --dir <pack_dir> --main main.cpp [--brute brute.cpp]
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

MAX_REQUEST_BYTES = 10 * 1024 * 1024  # 10 MB safety cap
MAX_SOURCE_FILE_BYTES = 2 * 1024 * 1024  # 2 MB cap for local .cpp files
MAX_TIME_LIMIT_MS = 10_000
COMPILE_TIMEOUT_SEC = 25
ALLOWED_SOURCE_EXTS = {".cpp", ".cc", ".cxx"}

# Cache root sits next to repo root (or current working dir if standalone)
SCRIPT_DIR = Path(__file__).resolve().parent
CACHE_ROOT = (SCRIPT_DIR.parent if SCRIPT_DIR.name == "tools" else Path.cwd()) / ".local_judge_cache"

ALLOWED_ORIGIN_RE = re.compile(
    r"^(https://algopath-hsg\.vercel\.app|http://localhost(:\d+)?|http://127\.0\.0\.1(:\d+)?)$",
    re.IGNORECASE,
)

MINGW_SETUP_GUIDE = """
[CHƯA TÌM THẤY TRÌNH BIÊN DỊCH g++ TRÊN MÁY]
Local Judge đã tự tìm trong PATH và các thư mục cài đặt phổ biến (WinLibs, MinGW, MSYS2, TDM-GCC, CodeBlocks, Dev-C++...) nhưng không thấy g++.exe.
Cách cài nhanh nhất trên Windows (mở PowerShell và chạy 1 lệnh):
  winget install -e --id BrechtSanders.WinLibs.POSIX.UCRT
Hoặc tải WinLibs (GCC 13/14 + UCRT, bản Win64) tại https://winlibs.com/ rồi giải nén vào C:\\mingw64.
Sau khi cài xong, mở lại tools/start_judge.bat để tự động nhận diện g++.
""".strip()

ANTIVIRUS_BLOCK_HINT = (
    "Không thể chạy file .exe tạm thời (bị chặn quyền truy cập). "
    "Phần mềm diệt virus (Windows Defender, Bkav Pro...) có thể đang chặn file biên dịch trong thư mục Temp. "
    "Hãy thêm thư mục dự án hoặc Temp vào danh sách loại trừ (Exclusion)."
)

_CLI_GPP_OVERRIDE: str | None = None


def _truncate(text: str | None, max_chars: int) -> str:
    s = str(text or "")
    if len(s) <= max_chars:
        return s
    return s[: max_chars - 24] + f"\n... [cắt gọn, tổng {len(s)} ký tự]"


def _safe_problem_id(raw: str | None) -> str:
    clean = re.sub(r"[^A-Za-z0-9_-]", "", str(raw or "TASK"))
    return (clean or "TASK")[:64]


def _validate_local_cpp_path(raw_path: str) -> tuple[bool, Path | None, str]:
    cleaned = str(raw_path or "").strip().strip('"').strip("'")
    if not cleaned:
        return False, None, "Đường dẫn file C++ đang trống."
    try:
        p = Path(cleaned).expanduser()
        if p.suffix.lower() not in ALLOWED_SOURCE_EXTS:
            return False, None, f"Chỉ chấp nhận file mã nguồn C++ ({', '.join(sorted(ALLOWED_SOURCE_EXTS))})."
        if not p.exists() or not p.is_file():
            return False, None, f"Không tìm thấy file: {p}"
        size = p.stat().st_size
        if size > MAX_SOURCE_FILE_BYTES:
            return False, None, f"File quá lớn ({size} bytes, giới hạn 2 MB)."
        return True, p.resolve(), ""
    except OSError as exc:
        return False, None, f"Không đọc được đường dẫn file: {exc}"


def _parse_gpp_version(version_line: str) -> tuple[int, ...]:
    matches = re.findall(r"(\d+\.\d+(?:\.\d+)?)", version_line or "")
    if not matches:
        return (0,)
    for token in reversed(matches):
        parts = tuple(int(x) for x in token.split("."))
        if parts[0] >= 4:
            return parts
    return tuple(int(x) for x in matches[-1].split("."))


def _probe_gpp_binary(candidate: str) -> tuple[bool, str]:
    try:
        res = subprocess.run(
            [candidate, "--version"],
            capture_output=True,
            text=True,
            timeout=5,
            encoding="utf-8",
            errors="replace",
        )
        if res.returncode != 0:
            return False, ""
        lines = (res.stdout or res.stderr or "").strip().splitlines()
        return True, (lines[0].strip() if lines else "g++ (unknown version)")
    except Exception:
        return False, ""


def _resolve_gpp_candidate(raw_path: str | None) -> str | None:
    if not raw_path:
        return None
    p = Path(raw_path.strip().strip('"'))
    if p.is_file():
        return str(p)
    if p.is_dir():
        exe_name = "g++.exe" if sys.platform == "win32" else "g++"
        for rel in (exe_name, Path("bin") / exe_name):
            cand = p / rel
            if cand.is_file():
                return str(cand)
    return None


def _scan_windows_gpp_candidates() -> list[str]:
    if sys.platform != "win32":
        return []

    exe_name = "g++.exe"
    user_profile = os.environ.get("USERPROFILE", "")
    local_app_data = os.environ.get("LOCALAPPDATA", "")

    direct_roots = [
        Path(r"C:\mingw64"),
        Path(r"C:\MinGW"),
        Path(r"C:\msys64"),
        Path(r"C:\TDM-GCC-64"),
        Path(r"C:\WinLibs"),
        Path(r"C:\Program Files\CodeBlocks"),
        Path(r"C:\Program Files (x86)\CodeBlocks"),
        Path(r"C:\Program Files\Dev-Cpp"),
        Path(r"C:\Program Files (x86)\Dev-Cpp"),
        Path(r"C:\Program Files\JetBrains"),
        Path(r"C:\Program Files\mingw-w64"),
        Path(r"C:\Program Files (x86)\mingw-w64"),
    ]
    if user_profile:
        direct_roots.append(Path(user_profile) / "scoop" / "apps")
    if local_app_data:
        direct_roots.append(Path(local_app_data) / "Programs")
        direct_roots.append(Path(local_app_data) / "Microsoft" / "WinGet" / "Packages")
        direct_roots.append(Path(local_app_data) / "Microsoft" / "WinGet" / "Links")

    found: list[str] = []
    seen: set[str] = set()

    def add_if_exists(p: Path) -> None:
        try:
            if p.is_file():
                norm = str(p.resolve())
                low = norm.lower()
                if low not in seen:
                    seen.add(low)
                    found.append(norm)
        except OSError:
            pass

    common_rel_paths = [
        Path("bin") / exe_name,
        Path("ucrt64") / "bin" / exe_name,
        Path("mingw64") / "bin" / exe_name,
        Path("mingw32") / "bin" / exe_name,
        Path("clang64") / "bin" / exe_name,
        Path("MinGW") / "bin" / exe_name,
        Path("MinGW64") / "bin" / exe_name,
        Path(exe_name),
    ]

    for root in direct_roots:
        if not root.exists():
            continue
        for rel in common_rel_paths:
            add_if_exists(root / rel)

        base_depth = len(root.parts)
        try:
            for dirpath, dirnames, filenames in os.walk(root):
                cur_depth = len(Path(dirpath).parts) - base_depth
                if cur_depth >= 4:
                    dirnames[:] = []
                if exe_name in filenames:
                    add_if_exists(Path(dirpath) / exe_name)
        except OSError:
            pass

    return found


def detect_gpp(gpp_override: str | None = None) -> dict[str, Any]:
    candidates: list[str] = []
    seen: set[str] = set()

    def push(path_str: str | None) -> None:
        if not path_str:
            return
        low = path_str.lower()
        if low not in seen:
            seen.add(low)
            candidates.append(path_str)

    push(_resolve_gpp_candidate(gpp_override or _CLI_GPP_OVERRIDE))
    push(_resolve_gpp_candidate(os.environ.get("GPP_PATH")))
    push(shutil.which("g++"))

    gpp_path: str | None = None
    version_line = ""
    for cand in candidates:
        ok, ver = _probe_gpp_binary(cand)
        if ok:
            gpp_path = cand
            version_line = ver
            break

    if not gpp_path and sys.platform == "win32":
        working: list[tuple[tuple[int, ...], str, str]] = []
        for cand in _scan_windows_gpp_candidates():
            if cand.lower() in seen:
                continue
            ok, ver = _probe_gpp_binary(cand)
            if ok:
                working.append((_parse_gpp_version(ver), cand, ver))
        if working:
            working.sort(key=lambda item: item[0], reverse=True)
            _, gpp_path, version_line = working[0]

    if not gpp_path:
        return {
            "available": False,
            "path": None,
            "version": None,
            "supports_stack_flag": False,
            "stack_flag_supported": False,
            "guide": MINGW_SETUP_GUIDE,
        }

    supports_stack_flag = False
    if sys.platform == "win32":
        try:
            with tempfile.TemporaryDirectory(prefix="algopath_probe_", ignore_cleanup_errors=True) as tmp:
                src = Path(tmp) / "probe.cpp"
                exe = Path(tmp) / "probe.exe"
                src.write_text("int main(){return 0;}\n", encoding="utf-8")
                probe = subprocess.run(
                    [gpp_path, "-O2", "-std=c++17", "-Wl,--stack,268435456", str(src), "-o", str(exe)],
                    capture_output=True,
                    timeout=10,
                )
                supports_stack_flag = probe.returncode == 0
        except Exception:
            supports_stack_flag = False

    return {
        "available": True,
        "path": gpp_path,
        "version": version_line or "g++ (unknown version)",
        "supports_stack_flag": supports_stack_flag,
        "stack_flag_supported": supports_stack_flag,
        "guide": "",
    }


def kill_process_tree(proc: subprocess.Popen[bytes]) -> None:
    if proc.poll() is not None:
        return
    if sys.platform == "win32":
        try:
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                capture_output=True,
                timeout=5,
            )
        except Exception:
            pass
    try:
        proc.kill()
    except Exception:
        pass
    try:
        proc.communicate(timeout=2)
    except Exception:
        try:
            proc.wait(timeout=2)
        except Exception:
            pass
    for stream in (proc.stdin, proc.stdout, proc.stderr):
        if stream is not None:
            try:
                stream.close()
            except Exception:
                pass


def _build_gpp_env(gpp_path: str | None) -> dict[str, str]:
    env = os.environ.copy()
    if not gpp_path:
        return env
    try:
        bin_dir = str(Path(gpp_path).resolve().parent)
    except OSError:
        bin_dir = str(Path(gpp_path).parent)
    if not bin_dir:
        return env
    cur_path = env.get("PATH", "")
    parts = [p for p in cur_path.split(os.pathsep) if p]
    if not any(p.rstrip("\\/").lower() == bin_dir.rstrip("\\/").lower() for p in parts):
        env["PATH"] = f"{bin_dir}{os.pathsep}{cur_path}" if cur_path else bin_dir
    return env


def compile_cpp(
    gpp_info: dict[str, Any],
    source_code: str,
    work_dir: Path,
    name: str,
) -> tuple[bool, Path | None, str]:
    if not gpp_info["available"] or not gpp_info["path"]:
        return False, None, MINGW_SETUP_GUIDE

    src_path = work_dir / f"{name}.cpp"
    exe_name = f"{name}.exe" if sys.platform == "win32" else name
    exe_path = work_dir / exe_name
    src_path.write_text(source_code, encoding="utf-8")

    cmd = [gpp_info["path"], "-O2", "-std=c++17", "-Wall", "-Wextra"]
    if gpp_info.get("supports_stack_flag") or gpp_info.get("stack_flag_supported"):
        cmd.append("-Wl,--stack,268435456")
    cmd.extend([str(src_path), "-o", str(exe_path)])

    try:
        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=COMPILE_TIMEOUT_SEC,
            encoding="utf-8",
            errors="replace",
            env=_build_gpp_env(gpp_info.get("path")),
        )
    except subprocess.TimeoutExpired:
        return False, None, f"Compile Error: Quá thời gian biên dịch ({COMPILE_TIMEOUT_SEC}s)."
    except (PermissionError, OSError) as exc:
        return False, None, f"{ANTIVIRUS_BLOCK_HINT}\nChi tiết hệ thống: {exc}"

    compile_msg = (proc.stderr or proc.stdout or "").strip()
    if proc.returncode != 0 or not exe_path.exists():
        return False, None, compile_msg or f"Compile Error (exit code {proc.returncode})."
    return True, exe_path, compile_msg


def run_executable(
    exe_path: Path,
    stdin_text: str,
    time_limit_ms: int,
    work_dir: Path,
    args: list[str] | None = None,
    io_mode: dict[str, Any] | None = None,
    env: dict[str, str] | None = None,
) -> dict[str, Any]:
    tl_ms = max(50, min(MAX_TIME_LIMIT_MS, int(time_limit_ms or 1000)))
    tl_sec = tl_ms / 1000.0
    cmd = [str(exe_path)] + (args or [])
    creationflags = subprocess.CREATE_NEW_PROCESS_GROUP if sys.platform == "win32" else 0

    use_file_io = bool(io_mode and str(io_mode.get("mode", "")).lower() == "file")
    prob_base = ""
    inp_file: Path | None = None
    out_file: Path | None = None

    if use_file_io:
        prob_base = re.sub(r"[^A-Za-z0-9_]", "", str(io_mode.get("fileName") or "TASK")) or "TASK"
        # Clean previous files and write <PROB>.INP (Windows is case-insensitive, Linux needs matching case)
        inp_file = work_dir / f"{prob_base}.INP"
        out_file = work_dir / f"{prob_base}.OUT"
        for p in (inp_file, out_file, work_dir / f"{prob_base.lower()}.inp", work_dir / f"{prob_base.lower()}.out"):
            try:
                if p.exists():
                    p.unlink()
            except OSError:
                pass
        inp_file.write_text(stdin_text, encoding="utf-8")
        if sys.platform != "win32" and prob_base.lower() != prob_base:
            (work_dir / f"{prob_base.lower()}.inp").write_text(stdin_text, encoding="utf-8")

    try:
        proc = subprocess.Popen(
            cmd,
            cwd=str(work_dir),
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            creationflags=creationflags,
            env=env,
        )
    except (PermissionError, OSError) as exc:
        return {
            "status": "ERR",
            "stdout": "",
            "stderr": f"{ANTIVIRUS_BLOCK_HINT} ({exc})",
            "runtime_ms": 0,
            "exit_code": -1,
        }

    started = time.perf_counter()
    try:
        stdout_b, stderr_b = proc.communicate(
            input=stdin_text.encode("utf-8", errors="replace"),
            timeout=tl_sec,
        )
        elapsed_ms = int(round((time.perf_counter() - started) * 1000))
        stdout_s = stdout_b.decode("utf-8", errors="replace").replace("\r\n", "\n")
        stderr_s = stderr_b.decode("utf-8", errors="replace").replace("\r\n", "\n")

        if use_file_io and out_file is not None:
            for cand_out in (out_file, work_dir / f"{prob_base.lower()}.out", work_dir / f"{prob_base.upper()}.OUT"):
                if cand_out.exists():
                    file_out_text = cand_out.read_text(encoding="utf-8", errors="replace").replace("\r\n", "\n")
                    if file_out_text != "" or not stdout_s.strip():
                        stdout_s = file_out_text
                    break

        if proc.returncode != 0:
            return {
                "status": "RTE",
                "stdout": stdout_s,
                "stderr": stderr_s or f"Exit code {proc.returncode}",
                "runtime_ms": elapsed_ms,
                "exit_code": proc.returncode,
            }
        return {
            "status": "OK",
            "stdout": stdout_s,
            "stderr": stderr_s,
            "runtime_ms": elapsed_ms,
            "exit_code": 0,
        }
    except subprocess.TimeoutExpired:
        kill_process_tree(proc)
        elapsed_ms = int(round((time.perf_counter() - started) * 1000))
        return {
            "status": "TLE",
            "stdout": "",
            "stderr": f"Time Limit Exceeded (> {tl_ms} ms)",
            "runtime_ms": max(elapsed_ms, tl_ms),
            "exit_code": -1,
        }
    except (PermissionError, OSError) as exc:
        kill_process_tree(proc)
        return {
            "status": "ERR",
            "stdout": "",
            "stderr": f"{ANTIVIRUS_BLOCK_HINT} ({exc})",
            "runtime_ms": int(round((time.perf_counter() - started) * 1000)),
            "exit_code": -1,
        }


def normalize_lines_tokens(text: str) -> list[str]:
    lines = [line.rstrip(" \t") for line in text.replace("\r\n", "\n").split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    return lines


def compare_outputs(expected: str, actual: str, mode: str = "tokens") -> dict[str, Any]:
    exp_norm = expected.replace("\r\n", "\n")
    act_norm = actual.replace("\r\n", "\n")
    norm_mode = (mode or "tokens").lower()

    if norm_mode == "exact":
        if exp_norm == act_norm:
            return {"verdict": "AC", "first_diff": None}
        exp_lines = exp_norm.split("\n")
        act_lines = act_norm.split("\n")
        for i in range(max(len(exp_lines), len(act_lines))):
            e = exp_lines[i] if i < len(exp_lines) else "<EOF>"
            a = act_lines[i] if i < len(act_lines) else "<EOF>"
            if e != a:
                return {
                    "verdict": "WA",
                    "first_diff": {
                        "line": i + 1,
                        "expected": e[:180],
                        "actual": a[:180],
                        "reason": f"Khác biệt exact tại dòng {i + 1}",
                    },
                }
        return {"verdict": "WA", "first_diff": {"line": 1, "expected": "", "actual": "", "reason": "Exact mismatch"}}

    if norm_mode in ("float", "float_1e6", "float_1e9"):
        eps = 1e-9 if norm_mode == "float_1e9" else 1e-6
        exp_tokens = exp_norm.split()
        act_tokens = act_norm.split()
        if len(exp_tokens) != len(act_tokens):
            return {
                "verdict": "WA",
                "first_diff": {
                    "line": 1,
                    "expected": f"{len(exp_tokens)} tokens",
                    "actual": f"{len(act_tokens)} tokens",
                    "reason": f"Số lượng token khác nhau ({len(exp_tokens)} vs {len(act_tokens)})",
                },
            }
        for idx, (et, at) in enumerate(zip(exp_tokens, act_tokens), start=1):
            try:
                ef = float(et)
                af = float(at)
                if math.isnan(ef) or math.isnan(af):
                    raise ValueError("NaN")
                if abs(ef - af) > eps * max(1.0, abs(ef)):
                    return {
                        "verdict": "WA",
                        "first_diff": {
                            "line": idx,
                            "expected": et[:180],
                            "actual": at[:180],
                            "reason": f"Sai số float vượt {eps:.0e} tại token #{idx}",
                        },
                    }
            except ValueError:
                if et != at:
                    return {
                        "verdict": "WA",
                        "first_diff": {
                            "line": idx,
                            "expected": et[:180],
                            "actual": at[:180],
                            "reason": f"Token #{idx} không khớp",
                        },
                    }
        return {"verdict": "AC", "first_diff": None}

    exp_lines = normalize_lines_tokens(exp_norm)
    act_lines = normalize_lines_tokens(act_norm)
    for i in range(max(len(exp_lines), len(act_lines))):
        e = exp_lines[i] if i < len(exp_lines) else "<EOF>"
        a = act_lines[i] if i < len(act_lines) else "<EOF>"
        if e != a:
            return {
                "verdict": "WA",
                "first_diff": {
                    "line": i + 1,
                    "expected": e[:180],
                    "actual": a[:180],
                    "reason": f"Sai kết quả tại dòng {i + 1}",
                },
            }
    return {"verdict": "AC", "first_diff": None}


def compute_spec_hash(
    problem_id: str,
    subtasks: list[dict[str, Any]],
    samples: list[dict[str, Any]],
    gen_cpp: str,
    brute_cpp: str,
    seed: int,
) -> str:
    payload = {
        "problemId": problem_id,
        "seed": seed,
        "genCpp": gen_cpp,
        "bruteCpp": brute_cpp,
        "samples": samples,
        "subtasks": [
            {
                "id": s.get("id"),
                "boundN": s.get("boundN"),
                "testCount": s.get("testCount"),
                "mode": s.get("mode"),
                "profile": s.get("profile"),
            }
            for s in subtasks
        ],
    }
    raw = json.dumps(payload, sort_keys=True, ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def ensure_cached_tests(
    gpp_info: dict[str, Any],
    problem_id: str,
    subtasks: list[dict[str, Any]],
    samples: list[dict[str, Any]],
    gen_cpp: str,
    brute_cpp: str,
    seed: int,
    force_regen: bool = False,
) -> tuple[bool, Path | None, bool, str, str]:
    """
    Ensures generated tests exist in `.local_judge_cache/<problemId>/<specHash>/`.
    Returns: (ok, cache_dir, cache_hit, spec_hash, error_msg)
    """
    spec_hash = compute_spec_hash(problem_id, subtasks, samples, gen_cpp, brute_cpp, seed)
    cache_dir = CACHE_ROOT / problem_id / spec_hash
    manifest_path = cache_dir / "manifest.json"

    if force_regen and cache_dir.exists():
        shutil.rmtree(cache_dir, ignore_errors=True)

    if manifest_path.exists():
        return True, cache_dir, True, spec_hash, ""

    cache_dir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="algopath_gen_", ignore_cleanup_errors=True) as tmp:
        gen_work = Path(tmp)
        gen_env = _build_gpp_env(gpp_info.get("path"))
        gen_exe: Path | None = None
        needs_gen = any(str(s.get("mode") or "sample").lower() != "sample" for s in subtasks)

        if needs_gen:
            if not gen_cpp.strip():
                shutil.rmtree(cache_dir, ignore_errors=True)
                return False, None, False, spec_hash, "Thiếu mã nguồn gen.cpp để sinh test cục bộ."
            ok_g, gen_exe, gen_msg = compile_cpp(gpp_info, gen_cpp, gen_work, "gen")
            if not ok_g or not gen_exe:
                shutil.rmtree(cache_dir, ignore_errors=True)
                return False, None, False, spec_hash, f"Lỗi biên dịch gen.cpp:\n{_truncate(gen_msg, 1000)}"

        brute_exe: Path | None = None
        if brute_cpp.strip():
            ok_b, brute_exe, brute_msg = compile_cpp(gpp_info, brute_cpp, gen_work, "brute")
            if not ok_b:
                shutil.rmtree(cache_dir, ignore_errors=True)
                return False, None, False, spec_hash, f"Lỗi biên dịch brute.cpp:\n{_truncate(brute_msg, 1000)}"

        manifest_subtasks: list[dict[str, Any]] = []
        for s_idx, sub in enumerate(subtasks):
            sub_id = str(sub.get("id") or f"sub{s_idx + 1}")
            sub_mode = str(sub.get("mode") or "sample").lower()
            bound_n = max(1, int(sub.get("boundN") or sub.get("bound_n") or 100))
            test_count = max(1, min(30, int(sub.get("testCount") or sub.get("test_count") or 5)))
            sub_dir = cache_dir / sub_id
            sub_dir.mkdir(parents=True, exist_ok=True)
            test_refs: list[dict[str, Any]] = []

            if sub_mode == "sample":
                for idx, samp in enumerate(samples):
                    t_name = str(samp.get("name") or f"sample_{idx + 1}")
                    inp_rel = f"{sub_id}/test_{idx + 1:02d}.inp"
                    out_rel = f"{sub_id}/test_{idx + 1:02d}.out"
                    (cache_dir / inp_rel).write_text(str(samp.get("input") or samp.get("in") or ""), encoding="utf-8")
                    exp_s = str(samp.get("expected") or samp.get("output") or samp.get("out") or "")
                    ref: dict[str, Any] = {"name": t_name, "input_file": inp_rel}
                    if exp_s != "":
                        (cache_dir / out_rel).write_text(exp_s, encoding="utf-8")
                        ref["expected_file"] = out_rel
                    test_refs.append(ref)
            else:
                assert gen_exe is not None
                for t_idx in range(test_count):
                    t_seed = seed + (s_idx + 1) * 1000 + t_idx + 1
                    t_name = f"{sub_id}_t{t_idx + 1:02d}"
                    gen_res = run_executable(gen_exe, "", 8000, gen_work, args=[str(t_seed), str(bound_n)], env=gen_env)
                    if gen_res["status"] != "OK":
                        shutil.rmtree(cache_dir, ignore_errors=True)
                        return (
                            False,
                            None,
                            False,
                            spec_hash,
                            f"gen.cpp lỗi tại {t_name} ({gen_res['status']}): {gen_res['stderr']}",
                        )
                    inp_rel = f"{sub_id}/test_{t_idx + 1:02d}.inp"
                    (cache_dir / inp_rel).write_text(gen_res["stdout"], encoding="utf-8")
                    ref = {"name": t_name, "input_file": inp_rel}

                    if brute_exe is not None and sub_mode in ("brute", "oracle"):
                        brute_res = run_executable(brute_exe, gen_res["stdout"], 8000, gen_work, env=gen_env)
                        if brute_res["status"] != "OK":
                            shutil.rmtree(cache_dir, ignore_errors=True)
                            return (
                                False,
                                None,
                                False,
                                spec_hash,
                                f"brute.cpp lỗi tại {t_name} ({brute_res['status']}): {brute_res['stderr']}",
                            )
                        out_rel = f"{sub_id}/test_{t_idx + 1:02d}.out"
                        (cache_dir / out_rel).write_text(brute_res["stdout"], encoding="utf-8")
                        ref["expected_file"] = out_rel

                    test_refs.append(ref)

            manifest_subtasks.append({"id": sub_id, "tests": test_refs})

        manifest_path.write_text(
            json.dumps(
                {
                    "problemId": problem_id,
                    "specHash": spec_hash,
                    "hasBruteCache": bool(brute_cpp.strip()),
                    "createdAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
                    "subtasks": manifest_subtasks,
                },
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )
    return True, cache_dir, False, spec_hash, ""


def judge_subtasks(
    main_cpp: str,
    subtasks: list[dict[str, Any]],
    brute_cpp: str = "",
    checker_cpp: str = "",
    compare_mode: str = "tokens",
    stop_on_fail: bool = False,
    base_dir: Path | None = None,
    problem_id: str = "TASK",
    gen_cpp: str = "",
    samples: list[dict[str, Any]] | None = None,
    seed: int = 202605,
    force_regen: bool = False,
    io_mode: dict[str, Any] | None = None,
) -> dict[str, Any]:
    clean_prob = _safe_problem_id(problem_id)
    total_pts = sum(int(s.get("points", 0) or 0) for s in subtasks)
    gpp_info = detect_gpp()
    if not gpp_info["available"]:
        return {
            "ok": False,
            "verdict": "ERR",
            "problemId": clean_prob,
            "cacheHit": False,
            "error": "Chưa tìm thấy trình biên dịch g++ trên máy. Hãy cài WinLibs / MinGW-w64 rồi mở lại tools/start_judge.bat.",
            "guide": MINGW_SETUP_GUIDE,
            "compilerError": "",
            "compile_output": "",
            "verified_score": 0,
            "perf_only_score": 0,
            "total_points": total_pts,
            "subtasks": [],
            "hack": None,
        }

    # Resolve cached local generation if subtasks do not carry inline `tests`
    cache_hit = False
    spec_hash = ""
    effective_base_dir = base_dir
    resolved_subtasks = subtasks
    has_cached_oracle = False

    has_inline_or_dir_tests = any(bool(s.get("tests")) for s in subtasks)
    if not has_inline_or_dir_tests and subtasks:
        ok_cache, cache_dir, cache_hit, spec_hash, cache_err = ensure_cached_tests(
            gpp_info=gpp_info,
            problem_id=clean_prob,
            subtasks=subtasks,
            samples=samples or [],
            gen_cpp=gen_cpp,
            brute_cpp=brute_cpp,
            seed=seed,
            force_regen=force_regen,
        )
        if not ok_cache or cache_dir is None:
            return {
                "ok": False,
                "verdict": "CE" if "Lỗi biên dịch" in cache_err else "ERR",
                "problemId": clean_prob,
                "cacheHit": False,
                "specHash": spec_hash,
                "error": cache_err,
                "compilerError": _truncate(cache_err, 1200),
                "compile_output": _truncate(cache_err, 1200),
                "verified_score": 0,
                "perf_only_score": 0,
                "total_points": total_pts,
                "subtasks": [],
                "hack": None,
            }
        effective_base_dir = cache_dir
        manifest = json.loads((cache_dir / "manifest.json").read_text(encoding="utf-8"))
        has_cached_oracle = bool(manifest.get("hasBruteCache"))
        tests_by_id = {m["id"]: m["tests"] for m in manifest.get("subtasks", [])}
        resolved_subtasks = [
            {**s, "tests": tests_by_id.get(str(s.get("id") or f"sub{idx + 1}"), [])}
            for idx, s in enumerate(subtasks)
        ]

    run_env = _build_gpp_env(gpp_info.get("path"))
    with tempfile.TemporaryDirectory(prefix="algopath_judge_", ignore_cleanup_errors=True) as tmp:
        work_dir = Path(tmp)

        ok_main, main_exe, main_compile_msg = compile_cpp(gpp_info, main_cpp, work_dir, "main")
        if not ok_main or not main_exe:
            short_ce = _truncate(main_compile_msg, 1200)
            return {
                "ok": False,
                "verdict": "CE",
                "problemId": clean_prob,
                "cacheHit": cache_hit,
                "specHash": spec_hash,
                "error": "Lỗi biên dịch main.cpp",
                "compilerError": short_ce,
                "compile_output": short_ce,
                "verified_score": 0,
                "perf_only_score": 0,
                "total_points": total_pts,
                "subtasks": [],
                "hack": None,
            }

        # Only compile brute.cpp live if tests were NOT pre-oracled in cache
        brute_exe: Path | None = None
        if brute_cpp.strip() and not has_cached_oracle:
            ok_brute, brute_exe, brute_msg = compile_cpp(gpp_info, brute_cpp, work_dir, "brute")
            if not ok_brute:
                short_ce = _truncate(brute_msg, 1200)
                return {
                    "ok": False,
                    "verdict": "CE",
                    "problemId": clean_prob,
                    "cacheHit": cache_hit,
                    "specHash": spec_hash,
                    "error": "Lỗi biên dịch brute.cpp",
                    "compilerError": short_ce,
                    "compile_output": short_ce,
                    "verified_score": 0,
                    "perf_only_score": 0,
                    "total_points": total_pts,
                    "subtasks": [],
                    "hack": None,
                }

        checker_exe: Path | None = None
        if checker_cpp.strip():
            ok_chk, checker_exe, chk_msg = compile_cpp(gpp_info, checker_cpp, work_dir, "checker")
            if not ok_chk:
                short_ce = _truncate(chk_msg, 1200)
                return {
                    "ok": False,
                    "verdict": "CE",
                    "problemId": clean_prob,
                    "cacheHit": cache_hit,
                    "specHash": spec_hash,
                    "error": "Lỗi biên dịch checker.cpp",
                    "compilerError": short_ce,
                    "compile_output": short_ce,
                    "verified_score": 0,
                    "perf_only_score": 0,
                    "total_points": total_pts,
                    "subtasks": [],
                    "hack": None,
                }

        subtask_results: list[dict[str, Any]] = []
        verified_score = 0
        perf_only_score = 0
        total_points = 0
        first_hack: dict[str, Any] | None = None
        stopped = False

        for sub_idx, sub in enumerate(resolved_subtasks):
            sub_id = str(sub.get("id") or f"sub{sub_idx + 1}")
            sub_name = str(sub.get("name") or f"Subtask {sub_idx + 1}")
            points = int(sub.get("points", 0) or 0)
            bound_n = int(sub.get("boundN") or sub.get("bound_n") or 0)
            total_points += points
            raw_mode = str(sub.get("mode") or "sample").lower()
            tl_ms = int(sub.get("time_limit_ms") or sub.get("timeLimitMs") or 1000)
            tests = sub.get("tests") or []

            effective_mode = raw_mode
            if raw_mode in ("brute", "oracle", "checker"):
                if raw_mode == "checker" and not checker_exe and not brute_exe and not has_cached_oracle:
                    effective_mode = "perf_only"
                elif raw_mode in ("brute", "oracle") and not brute_exe and not checker_exe and not has_cached_oracle:
                    effective_mode = "perf_only"
                else:
                    effective_mode = "oracle"

            test_results: list[dict[str, Any]] = []
            sub_passed = True
            max_runtime_ms = 0

            for t_idx, tc in enumerate(tests):
                if stopped:
                    break
                t_name = str(tc.get("name") or f"{sub_id}_t{t_idx + 1}")
                if "input_file" in tc and effective_base_dir is not None:
                    inp_text = (effective_base_dir / tc["input_file"]).read_text(encoding="utf-8", errors="replace")
                else:
                    inp_text = str(tc.get("input") or tc.get("inp") or "")

                if (
                    "expected_file" in tc
                    and effective_base_dir is not None
                    and (effective_base_dir / tc["expected_file"]).exists()
                ):
                    exp_text = (effective_base_dir / tc["expected_file"]).read_text(encoding="utf-8", errors="replace")
                else:
                    exp_text = str(tc.get("expected") or tc.get("output") or "")

                run_res = run_executable(main_exe, inp_text, tl_ms, work_dir, io_mode=io_mode, env=run_env)
                rt = run_res["runtime_ms"]
                if rt > max_runtime_ms:
                    max_runtime_ms = rt

                verdict = "AC"
                first_diff = None
                note = ""

                if run_res["status"] != "OK":
                    verdict = run_res["status"]
                    note = _truncate(run_res["stderr"], 240)
                    sub_passed = False
                elif effective_mode == "perf_only":
                    if not run_res["stdout"].strip():
                        verdict = "WA"
                        note = "Output rỗng (perf_only yêu cầu output hợp lệ không rỗng)."
                        sub_passed = False
                    else:
                        verdict = "PERF OK"
                elif effective_mode == "sample":
                    if not exp_text.strip() and exp_text == "":
                        verdict = "PERF OK"
                        note = "Không có expected output; chỉ kiểm tra chạy thành công."
                    else:
                        cmp_res = compare_outputs(exp_text, run_res["stdout"], compare_mode)
                        verdict = cmp_res["verdict"]
                        first_diff = cmp_res["first_diff"]
                        if verdict != "AC":
                            sub_passed = False
                elif effective_mode == "oracle":
                    ref_out = exp_text
                    if brute_exe is not None and not has_cached_oracle:
                        brute_tl = max(5000, tl_ms * 5)
                        brute_res = run_executable(brute_exe, inp_text, brute_tl, work_dir, env=run_env)
                        if brute_res["status"] != "OK":
                            verdict = "ERR"
                            note = f"brute.cpp lỗi ({brute_res['status']}): {_truncate(brute_res['stderr'], 180)}"
                            sub_passed = False
                        else:
                            ref_out = brute_res["stdout"]

                    if verdict != "ERR":
                        if checker_exe is not None:
                            inp_f = work_dir / "_chk_inp.txt"
                            out_f = work_dir / "_chk_out.txt"
                            ref_f = work_dir / "_chk_ref.txt"
                            inp_f.write_text(inp_text, encoding="utf-8")
                            out_f.write_text(run_res["stdout"], encoding="utf-8")
                            ref_f.write_text(ref_out, encoding="utf-8")
                            chk_res = run_executable(
                                checker_exe,
                                "",
                                3000,
                                work_dir,
                                args=[str(inp_f), str(out_f), str(ref_f)],
                                env=run_env,
                            )
                            if chk_res["status"] == "OK":
                                verdict = "AC"
                            else:
                                verdict = "WA"
                                note = _truncate(chk_res["stderr"] or "Checker từ chối đáp án.", 220)
                                sub_passed = False
                        else:
                            cmp_res = compare_outputs(ref_out, run_res["stdout"], compare_mode)
                            verdict = cmp_res["verdict"]
                            first_diff = cmp_res["first_diff"]
                            exp_text = ref_out
                            if verdict != "AC":
                                sub_passed = False

                test_results.append(
                    {
                        "name": t_name,
                        "verdict": verdict,
                        "runtime_ms": rt,
                        "first_diff": first_diff,
                        "note": note,
                    }
                )

                if verdict not in ("AC", "PERF OK"):
                    if first_hack is None:
                        hack_dir = CACHE_ROOT / clean_prob / "last_hack"
                        hack_dir.mkdir(parents=True, exist_ok=True)
                        (hack_dir / "hack.inp").write_text(inp_text, encoding="utf-8")
                        if exp_text:
                            (hack_dir / "expected.out").write_text(exp_text, encoding="utf-8")
                        (hack_dir / "actual.out").write_text(run_res["stdout"], encoding="utf-8")

                        preview_inp = _truncate(inp_text, 700)
                        preview_exp = _truncate(exp_text, 450)
                        preview_act = _truncate(run_res["stdout"], 450)
                        first_hack = {
                            "subtask_id": sub_id,
                            "subtask_name": sub_name,
                            "test_name": t_name,
                            "verdict": verdict,
                            "runtime_ms": rt,
                            "boundN": bound_n,
                            "hackPreview": preview_inp,
                            "input": preview_inp,
                            "expected": preview_exp,
                            "actual": preview_act,
                            "note": note,
                            "savedDir": str(hack_dir),
                        }
                    if stop_on_fail:
                        stopped = True

            if not tests:
                sub_verdict = "SKIP"
                sub_passed = False
            elif not sub_passed:
                failing = next((t["verdict"] for t in test_results if t["verdict"] not in ("AC", "PERF OK")), "WA")
                sub_verdict = failing
            elif effective_mode == "perf_only" or all(t["verdict"] == "PERF OK" for t in test_results):
                sub_verdict = "PERF OK"
                perf_only_score += points
            else:
                sub_verdict = "AC"
                verified_score += points

            subtask_results.append(
                {
                    "id": sub_id,
                    "name": sub_name,
                    "points": points,
                    "boundN": bound_n,
                    "timeLimitMs": tl_ms,
                    "requested_mode": raw_mode,
                    "effective_mode": effective_mode,
                    "verdict": sub_verdict,
                    "max_runtime_ms": max_runtime_ms,
                    "passed_tests": sum(1 for t in test_results if t["verdict"] in ("AC", "PERF OK")),
                    "total_tests": len(tests),
                    "tests": test_results[:20],
                }
            )

        overall_verdict = "AC"
        if first_hack is not None:
            overall_verdict = first_hack["verdict"]
        elif perf_only_score > 0 and verified_score == 0:
            overall_verdict = "PERF OK"

        short_warnings = _truncate(main_compile_msg, 800)
        return {
            "ok": True,
            "verdict": overall_verdict,
            "problemId": clean_prob,
            "cacheHit": cache_hit,
            "specHash": spec_hash,
            "compilerError": "",
            "compile_output": short_warnings,
            "verified_score": verified_score,
            "perf_only_score": perf_only_score,
            "total_points": total_points,
            "subtasks": subtask_results,
            "hack": first_hack,
        }


def make_handler():
    class JudgeHandler(BaseHTTPRequestHandler):
        def _resolve_cors_origin(self) -> str:
            origin = (self.headers.get("Origin") or "").strip()
            if origin and ALLOWED_ORIGIN_RE.match(origin):
                return origin
            return "https://algopath-hsg.vercel.app"

        def _send_cors_headers(self, is_options: bool = False) -> None:
            self.send_header("Access-Control-Allow-Origin", self._resolve_cors_origin())
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-API-Key")
            self.send_header("Access-Control-Allow-Private-Network", "true")
            if is_options:
                self.send_header("Access-Control-Max-Age", "86400")

        def _send_json(self, status_code: int, payload: dict[str, Any]) -> None:
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status_code)
            self._send_cors_headers()
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_OPTIONS(self) -> None:  # noqa: N802
            self.send_response(204)
            self._send_cors_headers(is_options=True)
            self.send_header("Content-Length", "0")
            self.end_headers()

        def do_GET(self) -> None:  # noqa: N802
            parsed = urlparse(self.path)
            route = parsed.path.rstrip("/")

            if route in ("", "/health"):
                info = detect_gpp()
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "service": "algopath-local-judge",
                        "version_bridge": "2.0",
                        "gpp_available": info["available"],
                        "path": info["path"],
                        "version": info["version"],
                        "supports_stack_flag": info["supports_stack_flag"],
                        "gpp_path": info["path"],
                        "gpp_version": info["version"],
                        "stack_flag_supported": info["supports_stack_flag"],
                        "cache_root": str(CACHE_ROOT),
                        "guide": info["guide"],
                    },
                )
                return

            if route == "/watch-status":
                qs = parse_qs(parsed.query)
                raw_path = (qs.get("path") or [""])[0]
                ok_p, valid_path, err = _validate_local_cpp_path(raw_path)
                if not ok_p or valid_path is None:
                    self._send_json(200, {"ok": False, "exists": False, "error": err})
                    return
                st = valid_path.stat()
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "exists": True,
                        "path": str(valid_path),
                        "mtimeMs": int(st.st_mtime * 1000),
                        "sizeBytes": st.st_size,
                    },
                )
                return

            self._send_json(404, {"ok": False, "error": "Not found"})

        def do_POST(self) -> None:  # noqa: N802
            try:
                length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                self._send_json(400, {"ok": False, "error": "Invalid Content-Length"})
                return

            if length <= 0 or length > MAX_REQUEST_BYTES:
                self._send_json(413, {"ok": False, "error": f"Request vượt giới hạn {MAX_REQUEST_BYTES} bytes"})
                return

            raw = self.rfile.read(length)
            try:
                data = json.loads(raw.decode("utf-8"))
            except Exception:
                self._send_json(400, {"ok": False, "error": "JSON không hợp lệ"})
                return

            route = urlparse(self.path).path.rstrip("/")

            # Resolve source code (inline or localFilePath)
            local_file_path = str(data.get("localFilePath") or "").strip()
            inline_code = str(
                data.get("sourceCode")
                or data.get("main_cpp")
                or data.get("source_code")
                or data.get("code")
                or ""
            )

            if local_file_path:
                ok_p, valid_path, err = _validate_local_cpp_path(local_file_path)
                if not ok_p or valid_path is None:
                    self._send_json(400, {"ok": False, "verdict": "ERR", "error": err})
                    return
                main_cpp = valid_path.read_text(encoding="utf-8", errors="replace")
            else:
                main_cpp = inline_code

            if route == "/judge" or "subtasks" in data:
                if not main_cpp.strip():
                    self._send_json(400, {"ok": False, "verdict": "ERR", "error": "Thiếu mã nguồn C++ (sourceCode hoặc localFilePath)."})
                    return

                res = judge_subtasks(
                    main_cpp=main_cpp,
                    subtasks=data.get("subtasks") or [],
                    brute_cpp=str(data.get("bruteCpp") or data.get("brute_cpp") or ""),
                    checker_cpp=str(data.get("checkerCpp") or data.get("checker_cpp") or ""),
                    compare_mode=str(data.get("comparator") or data.get("compare_mode") or "tokens"),
                    stop_on_fail=bool(data.get("stop_on_fail", False)),
                    problem_id=str(data.get("problemId") or data.get("problem_id") or "TASK"),
                    gen_cpp=str(data.get("genCpp") or data.get("gen_cpp") or ""),
                    samples=data.get("samples") or [],
                    seed=int(data.get("seed") or 202605),
                    force_regen=bool(data.get("forceRegen", False)),
                    io_mode=data.get("ioMode") or data.get("io_mode"),
                )
                self._send_json(200, res)
                return

            # Single-run compatibility endpoint
            stdin_text = str(data.get("stdin") or data.get("input") or "")
            tl_ms = int(data.get("time_limit_ms") or 2000)
            io_mode = data.get("ioMode") or data.get("io_mode")
            info = detect_gpp()
            if not info["available"]:
                self._send_json(
                    200,
                    {
                        "compile": {"code": 1, "stderr": MINGW_SETUP_GUIDE},
                        "run": {"code": 1, "stdout": "", "stderr": MINGW_SETUP_GUIDE},
                    },
                )
                return

            with tempfile.TemporaryDirectory(prefix="algopath_run_", ignore_cleanup_errors=True) as tmp:
                work_dir = Path(tmp)
                ok_c, exe_p, c_msg = compile_cpp(info, main_cpp, work_dir, "main")
                if not ok_c or not exe_p:
                    self._send_json(
                        200,
                        {
                            "compile": {"code": 1, "stderr": _truncate(c_msg, 1200)},
                            "run": {"code": 1, "stdout": "", "stderr": ""},
                        },
                    )
                    return
                run_res = run_executable(exe_p, stdin_text, tl_ms, work_dir, io_mode=io_mode, env=_build_gpp_env(info.get("path")))
                self._send_json(
                    200,
                    {
                        "compile": {"code": 0, "stderr": _truncate(c_msg, 800)},
                        "run": {
                            "code": run_res["exit_code"],
                            "stdout": run_res["stdout"],
                            "stderr": run_res["stderr"],
                            "signal": "SIGKILL" if run_res["status"] == "TLE" else "",
                        },
                        "runtime_ms": run_res["runtime_ms"],
                        "tle": run_res["status"] == "TLE",
                    },
                )

        def log_message(self, format: str, *args: Any) -> None:
            sys.stderr.write(f"[local_judge] {format % args}\n")

    return JudgeHandler


def run_cli(args: argparse.Namespace) -> int:
    if args.task:
        task_path = Path(args.task).resolve()
        if not task_path.exists():
            print(f"Lỗi: Không tìm thấy file task: {task_path}", file=sys.stderr)
            return 2
        ok_p, main_path, err = _validate_local_cpp_path(args.main)
        if not ok_p or main_path is None:
            print(f"Lỗi: {err}", file=sys.stderr)
            return 2
        task_data = json.loads(task_path.read_text(encoding="utf-8"))
        res = judge_subtasks(
            main_cpp=main_path.read_text(encoding="utf-8", errors="replace"),
            subtasks=task_data.get("subtasks") or [],
            brute_cpp=str(task_data.get("bruteCpp") or ""),
            checker_cpp=str(task_data.get("checkerCpp") or ""),
            compare_mode=args.compare or str(task_data.get("comparator") or "tokens"),
            stop_on_fail=args.stop_on_fail,
            problem_id=str(task_data.get("problemId") or "TASK"),
            gen_cpp=str(task_data.get("genCpp") or ""),
            samples=task_data.get("samples") or [],
            seed=int(task_data.get("seed") or 202605),
            force_regen=bool(args.force_regen),
            io_mode=task_data.get("ioMode"),
        )
        out_path = Path(args.out).resolve() if args.out else task_path.parent / "report.json"
        out_path.write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[local_judge] Đã xuất {out_path} (Verdict: {res['verdict']}, Verified: {res['verified_score']}/{res['total_points']}, cacheHit: {res.get('cacheHit')})")
        return 0 if res.get("verdict") in ("AC", "PERF OK") else 1

    pack_dir = Path(args.dir).resolve()
    subtasks_file = pack_dir / "subtasks.json"
    if not subtasks_file.exists():
        print(f"Lỗi: Không tìm thấy {subtasks_file} (hoặc dùng --task task.json)", file=sys.stderr)
        return 2

    main_path = Path(args.main)
    if not main_path.is_absolute():
        main_path = (pack_dir / main_path) if (pack_dir / main_path).exists() else main_path.resolve()
    if not main_path.exists():
        print(f"Lỗi: Không tìm thấy file main: {main_path}", file=sys.stderr)
        return 2
    main_cpp = main_path.read_text(encoding="utf-8", errors="replace")

    brute_cpp = ""
    if args.brute and Path(args.brute).exists():
        brute_cpp = Path(args.brute).read_text(encoding="utf-8", errors="replace")
    elif (pack_dir / "brute.cpp").exists():
        brute_cpp = (pack_dir / "brute.cpp").read_text(encoding="utf-8", errors="replace")

    checker_cpp = ""
    if args.checker and Path(args.checker).exists():
        checker_cpp = Path(args.checker).read_text(encoding="utf-8", errors="replace")
    elif (pack_dir / "checker.cpp").exists():
        checker_cpp = (pack_dir / "checker.cpp").read_text(encoding="utf-8", errors="replace")

    meta = json.loads(subtasks_file.read_text(encoding="utf-8"))
    res = judge_subtasks(
        main_cpp=main_cpp,
        subtasks=meta.get("subtasks") or [],
        brute_cpp=brute_cpp,
        checker_cpp=checker_cpp,
        compare_mode=args.compare or meta.get("compare_mode") or "tokens",
        stop_on_fail=args.stop_on_fail,
        base_dir=pack_dir,
        problem_id=str(meta.get("problem") or "TASK"),
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0 if res.get("verdict") in ("AC", "PERF OK") else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="AlgoPath HSG Local Companion Bridge & C++17 Judge")
    parser.add_argument("--serve", action="store_true", help="Chạy Localhost HTTP Bridge (127.0.0.1)")
    parser.add_argument("--port", type=int, default=8787, help="Port cho --serve (mặc định: 8787)")
    parser.add_argument("--task", type=str, default="", help="File task.json xuất từ AlgoPath Web")
    parser.add_argument("--out", type=str, default="", help="Đường dẫn lưu report.json (chế độ --task)")
    parser.add_argument("--force-regen", action="store_true", help="Xóa cache và sinh lại toàn bộ test")
    parser.add_argument("--dir", type=str, default=".", help="Thư mục gói Subtask chứa subtasks.json")
    parser.add_argument("--main", type=str, default="main.cpp", help="File lời giải chính (.cpp)")
    parser.add_argument("--brute", type=str, default="", help="File brute.cpp (tùy chọn)")
    parser.add_argument("--checker", type=str, default="", help="File checker.cpp (tùy chọn)")
    parser.add_argument("--compare", type=str, default="", help="tokens | exact | float_1e6 | float_1e9")
    parser.add_argument("--stop-on-fail", action="store_true", help="Dừng ngay khi gặp test lỗi đầu tiên")
    parser.add_argument("--gpp", type=str, default="", help="Đường dẫn trực tiếp tới g++.exe")
    args = parser.parse_args()

    global _CLI_GPP_OVERRIDE
    if args.gpp:
        _CLI_GPP_OVERRIDE = args.gpp

    if args.serve:
        gpp_info = detect_gpp()
        print("============================================================")
        print("  AlgoPath HSG - Local Companion Judge Bridge (v2.0)")
        print("============================================================")
        print(f"  Listening : http://127.0.0.1:{args.port}")
        print(f"  Cache Dir : {CACHE_ROOT}")
        if gpp_info["available"]:
            print(f"  Compiler  : [SAN SANG] {gpp_info['version']}")
            print(f"  Path      : {gpp_info['path']}")
        else:
            print("  Compiler  : [THIEU g++]")
            print(MINGW_SETUP_GUIDE)
        print("  Web App   : https://algopath-hsg.vercel.app")
        print("  (Nhan Ctrl+C de dung Local Judge)")
        print("============================================================")
        server = ThreadingHTTPServer(("127.0.0.1", args.port), make_handler())
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\n[local_judge] Đã dừng máy chủ Local Judge.")
            server.server_close()
        return 0

    return run_cli(args)


if __name__ == "__main__":
    sys.exit(main())
