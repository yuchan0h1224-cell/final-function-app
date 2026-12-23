"""
src/content/category*.ts 에 정의된 모든 예제의 코드를 로컬 Python 3로 실행하고,
마지막 step의 output과 일치하는지 검증합니다.

사용법:
    python scripts/verify_examples.py
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT_DIR / "src" / "content"


def load_examples_from_ts(ts_file: Path) -> list[dict]:
    """Node.js(v22+)를 사용해 TypeScript 모듈에서 examples 배열을 JSON으로 추출합니다."""
    file_url = ts_file.resolve().as_uri()
    script = (
        f"import({json.dumps(file_url)})"
        ".then(m => console.log(JSON.stringify(m.examples ?? [])))"
        ".catch(err => { console.error(err); process.exit(1); });"
    )
    proc = subprocess.run(
        ["node", "-e", script],
        cwd=ROOT_DIR,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if proc.returncode != 0:
        raise RuntimeError(f"{ts_file.name} 로드 실패:\n{proc.stderr}")
    return json.loads(proc.stdout.strip() or "[]")


def normalize_text(text: str) -> str:
    return text.replace("\r\n", "\n").rstrip("\n")


def run_example(example: dict) -> tuple[bool, str]:
    code: str = example["code"]
    steps: list[dict] = example.get("steps", [])
    if not steps:
        return False, "steps가 비어 있습니다."

    last_step = steps[-1]
    expected_output = normalize_text(last_step.get("output", ""))
    expected_error = bool(last_step.get("isError", False))

    inputs = example.get("inputs")
    stdin_data = "\n".join(str(x) for x in inputs) + "\n" if inputs else None

    proc = subprocess.run(
        [sys.executable, "-c", code],
        input=stdin_data,
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=10,
    )

    actual_stdout = normalize_text(proc.stdout)
    actual_stderr = normalize_text(proc.stderr)

    if proc.returncode != 0:
        if not expected_error:
            return (
                False,
                f"예상치 못한 파이썬 오류 발생:\n{actual_stderr}",
            )
        # 오류가 기대된 경우: 마지막 줄(예외 타입 및 메시지)이 포함/일치하는지 확인
        expected_last_line = expected_output.splitlines()[-1] if expected_output else ""
        actual_last_line = actual_stderr.splitlines()[-1] if actual_stderr else ""
        if expected_last_line != actual_last_line:
            return (
                False,
                f"오류 불일치\n  기대: {expected_last_line}\n  실제: {actual_last_line}",
            )
        return True, "OK (예외 일치)"

    if expected_error:
        return (
            False,
            f"오류({expected_output})를 기대했으나 정상 종료됨. 실제 출력: {actual_stdout!r}",
        )

    if actual_stdout != expected_output:
        return (
            False,
            f"출력 불일치\n  기대: {expected_output!r}\n  실제: {actual_stdout!r}",
        )

    return True, "OK"


def main() -> int:
    category_files = sorted(CONTENT_DIR.glob("category*.ts"))
    if not category_files:
        print("검증할 category*.ts 파일을 찾지 못했습니다.")
        return 1

    total = 0
    failures = 0

    for ts_file in category_files:
        examples = load_examples_from_ts(ts_file)
        for ex in examples:
            total += 1
            ex_id = ex.get("id", "<unknown>")
            ok, message = run_example(ex)
            status = "PASS" if ok else "FAIL"
            print(f"[{status}] {ts_file.name} :: {ex_id} - {message}")
            if not ok:
                failures += 1

    print(f"\n총 {total}개 예제 검사 완료 (성공 {total - failures}, 실패 {failures})")
    return 1 if failures > 0 else 0


if __name__ == "__main__":
    raise SystemExit(main())
