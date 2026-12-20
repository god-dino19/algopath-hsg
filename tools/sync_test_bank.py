#!/usr/bin/env python3
"""
AlgoPath HSG - Sync tiny text test packs (gen.cpp, brute.cpp, checker.cpp, meta.json)
between C:\\CP_Data\\local_tests\\ and an optional separate GitHub repo (e.g. algopath-tests).

Strictly REFUSES to push binary/large files (.inp, .out, .exe, .zip, or > 256 KB).

Usage:
  python tools/sync_test_bank.py status
  python tools/sync_test_bank.py pull --repo https://github.com/god-dino19/algopath-tests.git
  python tools/sync_test_bank.py push --repo https://github.com/god-dino19/algopath-tests.git
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path

DATA_DIR = Path(os.environ.get("ALGOPATH_DATA_DIR", r"C:\CP_Data"))
DEFAULT_LOCAL_DIR = DATA_DIR / "local_tests"
DEFAULT_REPO = os.environ.get("ALGOPATH_TESTS_REPO", "https://github.com/god-dino19/algopath-tests.git")

FORBIDDEN_EXTS = {".inp", ".out", ".exe", ".dll", ".zip", ".7z", ".rar", ".bin", ".o", ".obj"}
ALLOWED_NAMES = {"gen.cpp", "brute.cpp", "checker.cpp", "meta.json", "readme.md", ".gitignore"}
MAX_FILE_BYTES = 256 * 1024  # 256 KB strict cap


def run_git(cwd: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(
        ["git", *args],
        cwd=str(cwd),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=check,
    )


def validate_lightweight_tree(root: Path) -> list[str]:
    violations: list[str] = []
    for p in root.rglob("*"):
        if ".git" in p.parts:
            continue
        if p.is_dir():
            continue
        ext = p.suffix.lower()
        size = p.stat().st_size
        rel = p.relative_to(root).as_posix()
        if ext in FORBIDDEN_EXTS:
            violations.append(f"Cấm file nặng/binary: {rel}")
        elif size > MAX_FILE_BYTES:
            violations.append(f"File vượt quá 256 KB ({size // 1024} KB): {rel}")
        elif p.name.lower() not in ALLOWED_NAMES and ext not in {".cpp", ".hpp", ".json", ".md", ".txt"}:
            violations.append(f"Định dạng không được phép đồng bộ: {rel}")
    return violations


def ensure_gitignore(root: Path) -> None:
    gi = root / ".gitignore"
    if not gi.exists():
        gi.write_text(
            "# AlgoPath Tests Repo - ONLY tiny text generators & oracles\n"
            "*.inp\n*.out\n*.exe\n*.dll\n*.zip\n*.o\ntmp_run/\ncache/\n",
            encoding="utf-8",
        )


def main() -> int:
    ap = argparse.ArgumentParser(description="Sync C:\\CP_Data\\local_tests with external GitHub test-bank repo.")
    ap.add_argument("action", choices=["status", "pull", "push"], help="Hành động đồng bộ")
    ap.add_argument("--repo", default=DEFAULT_REPO, help="URL repo GitHub chứa bộ test nhẹ")
    ap.add_argument("--dir", default=str(DEFAULT_LOCAL_DIR), help="Thư mục local_tests (mặc định C:\\CP_Data\\local_tests)")
    ap.add_argument("--message", "-m", default="Sync local AlgoPath test packs", help="Commit message khi push")
    args = ap.parse_args()

    local_dir = Path(args.dir)
    local_dir.mkdir(parents=True, exist_ok=True)
    ensure_gitignore(local_dir)

    if args.action == "status":
        violations = validate_lightweight_tree(local_dir)
        packs = [d.name for d in sorted(local_dir.iterdir()) if d.is_dir() and (d / "meta.json").exists()]
        print(f"[sync_test_bank] Thư mục: {local_dir}")
        print(f"[sync_test_bank] Repo đích: {args.repo}")
        print(f"[sync_test_bank] Số bộ test trên máy: {len(packs)}")
        if violations:
            print("[sync_test_bank] CẢNH BÁO VI PHẠM (sẽ chặn push):")
            for v in violations:
                print(f"  - {v}")
            return 1
        print("[sync_test_bank] Hợp lệ 100% (chỉ chứa file text nhẹ).")
        if (local_dir / ".git").exists():
            st = run_git(local_dir, "status", "-s", check=False)
            print(st.stdout.strip() or "  (working tree clean)")
        else:
            print("  (Chưa init git. Chạy 'pull' hoặc 'push' khi bạn đã tạo repo trên GitHub.)")
        return 0

    if not (local_dir / ".git").exists():
        run_git(local_dir, "init", "-b", "main")
        run_git(local_dir, "remote", "add", "origin", args.repo)
    else:
        r = run_git(local_dir, "remote", "get-url", "origin", check=False)
        if r.returncode != 0:
            run_git(local_dir, "remote", "add", "origin", args.repo)
        elif r.stdout.strip() != args.repo:
            run_git(local_dir, "remote", "set-url", "origin", args.repo)

    if args.action == "pull":
        r = run_git(local_dir, "pull", "origin", "main", "--rebase", check=False)
        if r.returncode != 0:
            print(f"[sync_test_bank] Không thể pull từ {args.repo}:\n{r.stderr.strip()}", file=sys.stderr)
            print("Gợi ý: Hãy tạo repo trống 'algopath-tests' trên GitHub trước, hoặc set ALGOPATH_TESTS_REPO.", file=sys.stderr)
            return 1
        print(r.stdout.strip() or "[sync_test_bank] Pull thành công.")
        return 0

    if args.action == "push":
        violations = validate_lightweight_tree(local_dir)
        if violations:
            print("[sync_test_bank] TỪ CHỐI PUSH vì phát hiện file cấm/nặng:", file=sys.stderr)
            for v in violations:
                print(f"  - {v}", file=sys.stderr)
            return 1
        run_git(local_dir, "add", "-A")
        st = run_git(local_dir, "status", "--porcelain")
        if st.stdout.strip():
            run_git(local_dir, "commit", "-m", args.message)
        r = run_git(local_dir, "push", "-u", "origin", "main", check=False)
        if r.returncode != 0:
            print(f"[sync_test_bank] Push thất bại tới {args.repo}:\n{r.stderr.strip()}", file=sys.stderr)
            print("Gợi ý: Hãy đảm bảo repo đã tồn tại trên GitHub và bạn đã đăng nhập git.", file=sys.stderr)
            return 1
        print("[sync_test_bank] Đã đồng bộ bộ test nhẹ lên GitHub thành công!")
        return 0

    return 0


if __name__ == "__main__":
    sys.exit(main())
