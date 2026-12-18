#!/usr/bin/env python3
"""
AlgoPath HSG - Local C++17 Judge & Subtask Runner (Zero-dependency Python 3)

Modes:
  1. CLI mode:
     python tools/local_judge.py --dir <pack_dir> --main main.cpp [--brute brute.cpp] [--checker checker.cpp]
  2. Localhost Bridge mode:
     python tools/local_judge.py --serve --port 8787
"""

from __future__ import annotations

import argparse
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

MAX_REQUEST_BYTES = 10 * 1024 * 1024  # 10 MB safety cap
MAX_TIME_LIMIT_MS = 10_000
COMPILE_TIMEOUT_SEC = 25

MINGW_SETUP_GUIDE = """
[CHƯA TÌM THẤY TRÌNH BIÊN DỊCH g++ TRÊN MÁY]
Local Judge đã tự tìm trong PATH và các thư mục cài đặt phổ biến (MinGW, MSYS2, WinLibs, CodeBlocks, Dev-C++, Scoop...) nhưng không thấy g++.exe.
Cách cài nhanh nhất trên Windows (mở PowerShell và chạy 1 lệnh):
  winget install -e --id BrechtSanders.WinLibs.POSIX.UCRT
Hoặc tải WinLibs (GCC 13/14 + UCRT, bản Win64) tại https://winlibs.com/ rồi giải nén vào C:\\mingw64.
Sau khi cài xong, mở lại Local Judge để tự động nhận diện g++.
""".strip()

ANTIVIRUS_BLOCK_HINT = (
    "Không thể chạy file .exe tạm thời (bị chặn quyền truy cập). "
    "Phần mềm diệt virus (Windows Defender, Bkav Pro...) có thể đang chặn file biên dịch trong thư mục Temp. "
    "Hãy thêm thư mục Temp hoặc thư mục dự án vào danh sách loại trừ (Exclusion) của phần mềm diệt virus."
)

_CLI_GPP_OVERRIDE: str | None = None


def _parse_gpp_version(version_line: str) -> tuple[int, ...]:
    import re
    matches = re.findall(r"(\d+\.\d+(?:\.\d+)?)", version_line or "")
    if not matches:
        return (0,)
    # GCC version is usually the last x.y.z token on the first line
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

        # Bounded depth walk (max depth 4) for nested installs (WinLibs/JetBrains/Scoop/WinGet)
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

    # 1. Explicit --gpp CLI flag (highest priority)
    push(_resolve_gpp_candidate(gpp_override or _CLI_GPP_OVERRIDE))
    # 2. GPP_PATH environment variable
    push(_resolve_gpp_candidate(os.environ.get("GPP_PATH")))
    # 3. System PATH
    push(shutil.which("g++"))

    # Test explicit/env/PATH candidates first
    gpp_path: str | None = None
    version_line = ""
    for cand in candidates:
        ok, ver = _probe_gpp_binary(cand)
        if ok:
            gpp_path = cand
            version_line = ver
            break

    # 4. Fallback: scan standard Windows compiler folders and pick newest working g++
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
        )
    except subprocess.TimeoutExpired:
        return False, None, f"Compile Error: Quá thời gian biên dịch ({COMPILE_TIMEOUT_SEC}s)."
    except (PermissionError, OSError) as exc:
        print(f"[local_judge] {ANTIVIRUS_BLOCK_HINT} ({exc})", file=sys.stderr)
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
) -> dict[str, Any]:
    tl_ms = max(50, min(MAX_TIME_LIMIT_MS, int(time_limit_ms or 1000)))
    tl_sec = tl_ms / 1000.0
    cmd = [str(exe_path)] + (args or [])
    creationflags = subprocess.CREATE_NEW_PROCESS_GROUP if sys.platform == "win32" else 0

    try:
        proc = subprocess.Popen(
            cmd,
            cwd=str(work_dir),
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            creationflags=creationflags,
        )
    except (PermissionError, OSError) as exc:
        print(f"[local_judge] {ANTIVIRUS_BLOCK_HINT} ({exc})", file=sys.stderr)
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
        print(f"[local_judge] {ANTIVIRUS_BLOCK_HINT} ({exc})", file=sys.stderr)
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
        max_len = max(len(exp_lines), len(act_lines))
        for i in range(max_len):
            e = exp_lines[i] if i < len(exp_lines) else "<EOF>"
            a = act_lines[i] if i < len(act_lines) else "<EOF>"
            if e != a:
                return {
                    "verdict": "WA",
                    "first_diff": {
                        "line": i + 1,
                        "expected": e[:200],
                        "actual": a[:200],
                        "reason": f"Khac biet exact tai dong {i + 1}",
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
                    "reason": f"So luong token khac nhau ({len(exp_tokens)} vs {len(act_tokens)})",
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
                            "expected": et,
                            "actual": at,
                            "reason": f"Sai so float vuot {eps:.0e} tai token #{idx}",
                        },
                    }
            except ValueError:
                if et != at:
                    return {
                        "verdict": "WA",
                        "first_diff": {
                            "line": idx,
                            "expected": et,
                            "actual": at,
                            "reason": f"Token #{idx} khong khop",
                        },
                    }
        return {"verdict": "AC", "first_diff": None}

    # Default: 'tokens' / 'ignore_ws' (Themis default: ignore trailing spaces & trailing blank lines)
    exp_lines = normalize_lines_tokens(exp_norm)
    act_lines = normalize_lines_tokens(act_norm)
    max_len = max(len(exp_lines), len(act_lines))
    for i in range(max_len):
        e = exp_lines[i] if i < len(exp_lines) else "<EOF>"
        a = act_lines[i] if i < len(act_lines) else "<EOF>"
        if e != a:
            return {
                "verdict": "WA",
                "first_diff": {
                    "line": i + 1,
                    "expected": e[:200],
                    "actual": a[:200],
                    "reason": f"Sai ket qua tai dong {i + 1}",
                },
            }
    return {"verdict": "AC", "first_diff": None}


def judge_subtasks(
    main_cpp: str,
    subtasks: list[dict[str, Any]],
    brute_cpp: str = "",
    checker_cpp: str = "",
    compare_mode: str = "tokens",
    stop_on_fail: bool = False,
    base_dir: Path | None = None,
) -> dict[str, Any]:
    gpp_info = detect_gpp()
    if not gpp_info["available"]:
        return {
            "ok": False,
            "verdict": "ERR",
            "error": "Chưa tìm thấy trình biên dịch g++ trên máy. Hãy cài WinLibs / MinGW-w64 rồi mở lại Local Judge.",
            "guide": MINGW_SETUP_GUIDE,
            "compile_output": "",
            "verified_score": 0,
            "perf_only_score": 0,
            "total_points": sum(int(s.get("points", 0) or 0) for s in subtasks),
            "subtasks": [],
            "hack": None,
        }

    with tempfile.TemporaryDirectory(prefix="algopath_judge_", ignore_cleanup_errors=True) as tmp:
        work_dir = Path(tmp)

        ok_main, main_exe, main_compile_msg = compile_cpp(gpp_info, main_cpp, work_dir, "main")
        if not ok_main or not main_exe:
            return {
                "ok": False,
                "verdict": "CE",
                "error": "Loi bien dich main.cpp",
                "compile_output": main_compile_msg,
                "verified_score": 0,
                "perf_only_score": 0,
                "total_points": sum(int(s.get("points", 0) or 0) for s in subtasks),
                "subtasks": [],
                "hack": None,
            }

        brute_exe: Path | None = None
        if brute_cpp.strip():
            ok_brute, brute_exe, brute_msg = compile_cpp(gpp_info, brute_cpp, work_dir, "brute")
            if not ok_brute:
                return {
                    "ok": False,
                    "verdict": "CE",
                    "error": "Loi bien dich brute.cpp",
                    "compile_output": brute_msg,
                    "verified_score": 0,
                    "perf_only_score": 0,
                    "total_points": sum(int(s.get("points", 0) or 0) for s in subtasks),
                    "subtasks": [],
                    "hack": None,
                }

        checker_exe: Path | None = None
        if checker_cpp.strip():
            ok_chk, checker_exe, chk_msg = compile_cpp(gpp_info, checker_cpp, work_dir, "checker")
            if not ok_chk:
                return {
                    "ok": False,
                    "verdict": "CE",
                    "error": "Loi bien dich checker.cpp",
                    "compile_output": chk_msg,
                    "verified_score": 0,
                    "perf_only_score": 0,
                    "total_points": sum(int(s.get("points", 0) or 0) for s in subtasks),
                    "subtasks": [],
                    "hack": None,
                }

        subtask_results: list[dict[str, Any]] = []
        verified_score = 0
        perf_only_score = 0
        total_points = 0
        first_hack: dict[str, Any] | None = None
        stopped = False

        for sub_idx, sub in enumerate(subtasks):
            sub_id = str(sub.get("id") or f"sub{sub_idx + 1}")
            sub_name = str(sub.get("name") or f"Subtask {sub_idx + 1}")
            points = int(sub.get("points", 0) or 0)
            total_points += points
            raw_mode = str(sub.get("mode") or "sample").lower()
            tl_ms = int(sub.get("time_limit_ms") or sub.get("timeLimitMs") or 1000)
            tests = sub.get("tests") or []

            # Honest tier resolution
            effective_mode = raw_mode
            if raw_mode in ("brute", "oracle", "checker"):
                if raw_mode == "checker" and not checker_exe and not brute_exe:
                    effective_mode = "perf_only"
                elif raw_mode in ("brute", "oracle") and not brute_exe and not checker_exe:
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
                if "input_file" in tc and base_dir is not None:
                    inp_text = (base_dir / tc["input_file"]).read_text(encoding="utf-8", errors="replace")
                else:
                    inp_text = str(tc.get("input") or tc.get("inp") or "")

                if "expected_file" in tc and base_dir is not None and (base_dir / tc["expected_file"]).exists():
                    exp_text = (base_dir / tc["expected_file"]).read_text(encoding="utf-8", errors="replace")
                else:
                    exp_text = str(tc.get("expected") or tc.get("output") or "")

                run_res = run_executable(main_exe, inp_text, tl_ms, work_dir)
                rt = run_res["runtime_ms"]
                if rt > max_runtime_ms:
                    max_runtime_ms = rt

                verdict = "AC"
                first_diff = None
                note = ""

                if run_res["status"] != "OK":
                    verdict = run_res["status"]  # TLE or RTE
                    note = run_res["stderr"]
                    sub_passed = False
                elif effective_mode == "perf_only":
                    if not run_res["stdout"].strip():
                        verdict = "WA"
                        note = "Output rong (perf_only yeu cau output hop le khong rong)."
                        sub_passed = False
                    else:
                        verdict = "PERF OK"
                elif effective_mode == "sample":
                    if not exp_text.strip() and exp_text == "":
                        verdict = "PERF OK"
                        note = "Khong co expected output; chi kiem tra chay thanh cong."
                    else:
                        cmp_res = compare_outputs(exp_text, run_res["stdout"], compare_mode)
                        verdict = cmp_res["verdict"]
                        first_diff = cmp_res["first_diff"]
                        if verdict != "AC":
                            sub_passed = False
                elif effective_mode == "oracle":
                    ref_out = exp_text
                    if brute_exe is not None:
                        brute_tl = max(5000, tl_ms * 5)
                        brute_res = run_executable(brute_exe, inp_text, brute_tl, work_dir)
                        if brute_res["status"] != "OK":
                            verdict = "ERR"
                            note = f"brute.cpp loi ({brute_res['status']}): {brute_res['stderr']}"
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
                            )
                            if chk_res["status"] == "OK":
                                verdict = "AC"
                            else:
                                verdict = "WA"
                                note = chk_res["stderr"] or "Checker tu choi dap an."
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
                        first_hack = {
                            "subtask_id": sub_id,
                            "test_name": t_name,
                            "verdict": verdict,
                            "input": inp_text,
                            "expected": exp_text,
                            "actual": run_res["stdout"],
                            "note": note,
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
                    "requested_mode": raw_mode,
                    "effective_mode": effective_mode,
                    "verdict": sub_verdict,
                    "max_runtime_ms": max_runtime_ms,
                    "passed_tests": sum(1 for t in test_results if t["verdict"] in ("AC", "PERF OK")),
                    "total_tests": len(tests),
                    "tests": test_results,
                }
            )

        overall_verdict = "AC"
        if first_hack is not None:
            overall_verdict = first_hack["verdict"]
        elif perf_only_score > 0 and verified_score == 0:
            overall_verdict = "PERF OK"

        return {
            "ok": True,
            "verdict": overall_verdict,
            "compile_output": main_compile_msg,
            "verified_score": verified_score,
            "perf_only_score": perf_only_score,
            "total_points": total_points,
            "subtasks": subtask_results,
            "hack": first_hack,
        }


def make_handler(gpp_info_ref: dict[str, Any]):
    class JudgeHandler(BaseHTTPRequestHandler):
        def _send_cors_headers(self, is_options: bool = False) -> None:
            self.send_header("Access-Control-Allow-Origin", "*")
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
            if self.path.rstrip("/") == "/health" or self.path == "/":
                info = detect_gpp()
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "service": "algopath-local-judge",
                        "gpp_available": info["available"],
                        "path": info["path"],
                        "version": info["version"],
                        "supports_stack_flag": info["supports_stack_flag"],
                        "gpp_path": info["path"],
                        "gpp_version": info["version"],
                        "stack_flag_supported": info["supports_stack_flag"],
                        "guide": info["guide"],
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
                self._send_json(413, {"ok": False, "error": f"Request size vuot gioi han {MAX_REQUEST_BYTES} bytes"})
                return

            raw = self.rfile.read(length)
            try:
                data = json.loads(raw.decode("utf-8"))
            except Exception:
                self._send_json(400, {"ok": False, "error": "JSON khong hop le"})
                return

            path = self.path.rstrip("/")
            if path == "/judge" or "subtasks" in data:
                main_cpp = str(data.get("main_cpp") or data.get("code") or "")
                brute_cpp = str(data.get("brute_cpp") or "")
                checker_cpp = str(data.get("checker_cpp") or "")
                compare_mode = str(data.get("compare_mode") or "tokens")
                stop_on_fail = bool(data.get("stop_on_fail", False))
                subtasks = data.get("subtasks") or []
                if not main_cpp.strip():
                    self._send_json(400, {"ok": False, "error": "Thieu main_cpp"})
                    return
                res = judge_subtasks(
                    main_cpp=main_cpp,
                    subtasks=subtasks,
                    brute_cpp=brute_cpp,
                    checker_cpp=checker_cpp,
                    compare_mode=compare_mode,
                    stop_on_fail=stop_on_fail,
                )
                self._send_json(200, res)
                return

            # Compatibility single-run endpoint (used by TestRunnerPanel "Chạy C++17")
            code = str(data.get("source_code") or data.get("code") or data.get("main_cpp") or "")
            stdin_text = str(data.get("stdin") or data.get("input") or "")
            tl_ms = int(data.get("time_limit_ms") or 2000)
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
                ok_c, exe_p, c_msg = compile_cpp(info, code, work_dir, "main")
                if not ok_c or not exe_p:
                    self._send_json(
                        200,
                        {
                            "compile": {"code": 1, "stderr": c_msg},
                            "run": {"code": 1, "stdout": "", "stderr": ""},
                        },
                    )
                    return
                run_res = run_executable(exe_p, stdin_text, tl_ms, work_dir)
                self._send_json(
                    200,
                    {
                        "compile": {"code": 0, "stderr": c_msg},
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
    pack_dir = Path(args.dir).resolve()
    subtasks_file = pack_dir / "subtasks.json"
    if not subtasks_file.exists():
        print(f"Loi: Khong tim thay {subtasks_file}", file=sys.stderr)
        return 2

    main_path = Path(args.main)
    if not main_path.is_absolute():
        main_path = (pack_dir / main_path) if (pack_dir / main_path).exists() else main_path.resolve()
    if not main_path.exists():
        print(f"Loi: Khong tim thay file main: {main_path}", file=sys.stderr)
        return 2
    main_cpp = main_path.read_text(encoding="utf-8", errors="replace")

    brute_cpp = ""
    if args.brute:
        bp = Path(args.brute)
        if not bp.is_absolute() and (pack_dir / bp).exists():
            bp = pack_dir / bp
        if bp.exists():
            brute_cpp = bp.read_text(encoding="utf-8", errors="replace")
    elif (pack_dir / "brute.cpp").exists():
        brute_cpp = (pack_dir / "brute.cpp").read_text(encoding="utf-8", errors="replace")
    elif (pack_dir / "slow_sol.cpp").exists():
        brute_cpp = (pack_dir / "slow_sol.cpp").read_text(encoding="utf-8", errors="replace")

    checker_cpp = ""
    if args.checker:
        cp = Path(args.checker)
        if not cp.is_absolute() and (pack_dir / cp).exists():
            cp = pack_dir / cp
        if cp.exists():
            checker_cpp = cp.read_text(encoding="utf-8", errors="replace")
    elif (pack_dir / "checker.cpp").exists():
        checker_cpp = (pack_dir / "checker.cpp").read_text(encoding="utf-8", errors="replace")

    meta = json.loads(subtasks_file.read_text(encoding="utf-8"))
    subtasks = meta.get("subtasks") or []
    compare_mode = args.compare or meta.get("compare_mode") or "tokens"

    res = judge_subtasks(
        main_cpp=main_cpp,
        subtasks=subtasks,
        brute_cpp=brute_cpp,
        checker_cpp=checker_cpp,
        compare_mode=compare_mode,
        stop_on_fail=args.stop_on_fail,
        base_dir=pack_dir,
    )

    if not res["ok"]:
        print(f"\n[VERDICT: {res['verdict']}] {res.get('error', '')}")
        if res.get("guide"):
            print("\n" + res["guide"])
        if res.get("compile_output"):
            print("\n--- Compiler Output ---\n" + res["compile_output"])
        return 1

    print("\n=== ALGOPATH LOCAL JUDGE SCORECARD ===")
    print(f"Pack: {pack_dir} | Compare: {compare_mode}")
    print("-" * 72)
    print(f"{'Subtask':<26} {'Mode':<10} {'Tests':<9} {'MaxTime':<10} {'Pts':<6} {'Verdict'}")
    print("-" * 72)
    for sub in res["subtasks"]:
        tests_str = f"{sub['passed_tests']}/{sub['total_tests']}"
        rt_str = f"{sub['max_runtime_ms']} ms"
        print(f"{sub['name'][:25]:<26} {sub['effective_mode']:<10} {tests_str:<9} {rt_str:<10} {sub['points']:<6} {sub['verdict']}")
        for tc in sub["tests"]:
            note_suffix = f" | {tc['note']}" if tc.get("note") else ""
            if tc.get("first_diff"):
                note_suffix += f" | {tc['first_diff']['reason']}"
            print(f"   - {tc['name']:<22} {tc['verdict']:<8} ({tc['runtime_ms']} ms){note_suffix}")
    print("-" * 72)
    print(f"Verified Score (AC)  : {res['verified_score']} / {res['total_points']}")
    print(f"Perf-Only Score      : {res['perf_only_score']} / {res['total_points']} (chi xac nhan chay nhanh, khong co oracle)")
    print(f"Overall Verdict      : {res['verdict']}")

    hack = res.get("hack")
    if hack:
        hack_inp = pack_dir / "hack.inp"
        hack_inp.write_text(hack["input"], encoding="utf-8")
        if hack.get("expected"):
            (pack_dir / "expected.out").write_text(hack["expected"], encoding="utf-8")
        if hack.get("actual") is not None:
            (pack_dir / "actual.out").write_text(hack["actual"], encoding="utf-8")
        print(f"\n[HACK SAVED] Test loi dau tien ({hack['test_name']} - {hack['verdict']}) da luu tai: {hack_inp}")

    return 0 if res["verdict"] in ("AC", "PERF OK") else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="AlgoPath HSG Local C++17 Judge")
    parser.add_argument("--serve", action="store_true", help="Chay Localhost HTTP Bridge (127.0.0.1)")
    parser.add_argument("--port", type=int, default=8787, help="Port cho --serve (mac dinh: 8787)")
    parser.add_argument("--dir", type=str, default=".", help="Thu muc goi Subtask chua subtasks.json")
    parser.add_argument("--main", type=str, default="main.cpp", help="File loi giai chinh (.cpp)")
    parser.add_argument("--brute", type=str, default="", help="File brute.cpp / slow_sol.cpp (tuy chon)")
    parser.add_argument("--checker", type=str, default="", help="File checker.cpp (tuy chon)")
    parser.add_argument("--compare", type=str, default="", help="tokens | exact | float_1e6 | float_1e9")
    parser.add_argument("--stop-on-fail", action="store_true", help="Dung ngay khi gap test loi dau tien")
    parser.add_argument("--gpp", type=str, default="", help="Duong dan truc tiep toi g++.exe (uu tien hon GPP_PATH va PATH)")
    args = parser.parse_args()

    global _CLI_GPP_OVERRIDE
    if args.gpp:
        _CLI_GPP_OVERRIDE = args.gpp

    if args.serve:
        gpp_info = detect_gpp()
        print(f"[local_judge] Starting HTTP Bridge on http://127.0.0.1:{args.port}")
        if gpp_info["available"]:
            print(f"[local_judge] Detected g++: {gpp_info['version']} ({gpp_info['path']})")
        else:
            print("[local_judge] WARNING: g++ not found on this machine.")
            print(MINGW_SETUP_GUIDE)
        server = ThreadingHTTPServer(("127.0.0.1", args.port), make_handler(gpp_info))
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\n[local_judge] Shutting down...")
            server.server_close()
        return 0

    return run_cli(args)


if __name__ == "__main__":
    sys.exit(main())
