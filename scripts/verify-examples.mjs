import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadPyodide } from 'pyodide';

const ROOT_DIR = resolve(import.meta.dirname, '..');
const CONTENT_DIR = join(ROOT_DIR, 'src', 'content');

function normalizeText(text) {
  return String(text ?? '').replace(/\r\n/g, '\n').replace(/\n+$/, '');
}

function extractErrorName(text) {
  const lines = normalizeText(text).split('\n').filter(Boolean);
  if (lines.length === 0) return '';
  const lastLine = lines[lines.length - 1];
  const match = lastLine.match(/^([A-Za-z_][A-Za-z0-9_]*(?:Error|Exception|Warning))(?::|$)/);
  return match ? match[1] : lastLine;
}

async function runPython(pyodide, code, stdin = '') {
  pyodide.globals.set('__verify_code__', code);
  pyodide.globals.set('__verify_stdin__', stdin);
  const rawResult = await pyodide.runPythonAsync(PY_RUNNER);
  const [stdoutVal, errorName, errorLine] = rawResult.toJs();
  rawResult.destroy?.();
  return { stdout: normalizeText(stdoutVal), errorName, errorLine };
}

const PY_RUNNER = `
import io, sys, traceback

_stdout = io.StringIO()
_stderr = io.StringIO()
_old_stdout, _old_stderr, _old_stdin = sys.stdout, sys.stderr, sys.stdin
sys.stdout = _stdout
sys.stderr = _stderr
sys.stdin = io.StringIO(__verify_stdin__)

_error_name = ""
_error_line = ""

try:
    _ns = {}
    exec(compile(__verify_code__, "<example>", "exec"), _ns)
except Exception as _exc:
    _error_name = type(_exc).__name__
    _msg = str(_exc)
    _error_line = f"{_error_name}: {_msg}" if _msg else _error_name
finally:
    sys.stdout = _old_stdout
    sys.stderr = _old_stderr
    sys.stdin = _old_stdin

(_stdout.getvalue(), _error_name, _error_line)
`;

/**
 * 객관식 문제 검사:
 * - 문제 5개, 보기 4개, 정답 번호 1~4, 보기 중복 없음
 * - checkOutput이 true면 code를 실제로 실행해
 *   (정상 종료) 출력 == 정답 보기, 그리고 다른 보기와는 다름
 *   (오류) 오류 이름이 정답 보기에만 들어 있음
 */
async function checkQuiz(pyodide, fileName, quiz) {
  const problems = [];
  if (!Array.isArray(quiz) || quiz.length !== 5) {
    problems.push(`문제 수가 5개가 아닙니다 (현재 ${quiz?.length ?? 0}개).`);
    return problems;
  }
  for (const [i, q] of quiz.entries()) {
    const label = `${i + 1}번(${q.id})`;
    if (!Array.isArray(q.choices) || q.choices.length !== 4) {
      problems.push(`${label}: 보기가 4개가 아닙니다.`);
      continue;
    }
    if (new Set(q.choices).size !== 4) {
      problems.push(`${label}: 같은 보기가 있습니다.`);
    }
    if (![1, 2, 3, 4].includes(q.answer)) {
      problems.push(`${label}: 정답 번호가 1~4가 아닙니다.`);
      continue;
    }
    if (!q.checkOutput) continue;
    if (!q.code) {
      problems.push(`${label}: checkOutput인데 code가 없습니다.`);
      continue;
    }
    const correct = q.choices[q.answer - 1];
    const run = await runPython(pyodide, q.code);
    if (run.errorName) {
      const holders = q.choices.filter((c) => c.includes(run.errorName));
      if (!correct.includes(run.errorName) || holders.length !== 1) {
        problems.push(
          `${label}: 실제로는 ${run.errorLine} 오류가 나는데 정답 보기("${correct}")와 맞지 않습니다.`
        );
      }
    } else {
      const same = q.choices.filter((c) => normalizeText(c) === run.stdout);
      if (normalizeText(correct) !== run.stdout || same.length !== 1) {
        problems.push(
          `${label}: 실제 출력 "${run.stdout}"이(가) 정답 보기 "${correct}"와 다릅니다.`
        );
      }
    }
  }
  console.log(
    problems.length === 0
      ? `[통과] ${fileName} :: 객관식 5문제`
      : `[실패] ${fileName} :: 객관식\n  - ${problems.join('\n  - ')}`
  );
  return problems;
}

async function runExample(pyodide, example) {
  const steps = example.steps ?? [];
  if (steps.length === 0) {
    return {
      ok: false,
      expectedLabel: '기대 출력',
      expectedValue: '(steps 없음)',
      actualLabel: '실제 출력',
      actualValue: '(실행 불가)',
      reason: 'steps 배열이 비어 있습니다.',
    };
  }

  const lastStep = steps[steps.length - 1];
  const expectedOutput = normalizeText(lastStep.output);
  const expectedError = Boolean(lastStep.isError);
  const inputs = Array.isArray(example.inputs)
    ? example.inputs.map(String).join('\n') + '\n'
    : '';

  const { stdout: actualStdout, errorName, errorLine } = await runPython(
    pyodide,
    example.code,
    inputs
  );

  if (errorName) {
    if (!expectedError) {
      return {
        ok: false,
        expectedLabel: '기대 출력',
        expectedValue: expectedOutput || '(출력 없음)',
        actualLabel: '실제 오류',
        actualValue: errorLine,
        reason: '예상치 못한 파이썬 오류가 발생했습니다.',
      };
    }

    const expectedErrName = extractErrorName(expectedOutput);
    const expectedLastLine =
      expectedOutput.split('\n').filter(Boolean).pop() ?? '';
    const matched =
      expectedErrName === errorName || expectedLastLine === errorLine;

    return {
      ok: matched,
      expectedLabel: '기대 오류',
      expectedValue: expectedLastLine || expectedErrName,
      actualLabel: '실제 오류',
      actualValue: errorLine,
      reason: matched ? '' : '기대 오류와 실제 오류가 일치하지 않습니다.',
    };
  }

  if (expectedError) {
    return {
      ok: false,
      expectedLabel: '기대 오류',
      expectedValue: expectedOutput,
      actualLabel: '실제 출력',
      actualValue: actualStdout || '(출력 없음)',
      reason: '오류가 발생해야 하지만 정상 종료되었습니다.',
    };
  }

  const matched = actualStdout === expectedOutput;
  return {
    ok: matched,
    expectedLabel: '기대 출력',
    expectedValue: expectedOutput || '(출력 없음)',
    actualLabel: '실제 출력',
    actualValue: actualStdout || '(출력 없음)',
    reason: matched ? '' : '기대 출력과 실제 출력이 일치하지 않습니다.',
  };
}

async function main() {
  const categoryFiles = readdirSync(CONTENT_DIR)
    .filter((name) => /^category\d+\.ts$/.test(name))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

  if (categoryFiles.length === 0) {
    console.error('검증할 category*.ts 파일을 찾지 못했습니다.');
    process.exit(1);
  }

  console.log('Pyodide 파이썬 실행 환경을 불러오는 중...');
  const pyodide = await loadPyodide();

  let total = 0;
  let passed = 0;
  let failed = 0;
  let quizFailed = 0;

  for (const fileName of categoryFiles) {
    const fileUrl = pathToFileURL(join(CONTENT_DIR, fileName)).href;
    const mod = await import(fileUrl);
    const examples = mod.examples ?? [];

    const quizProblems = await checkQuiz(pyodide, fileName, mod.quiz);
    if (quizProblems.length > 0) quizFailed += 1;

    for (const example of examples) {
      total += 1;
      const result = await runExample(pyodide, example);
      const status = result.ok ? '통과' : '실패';

      if (result.ok) {
        passed += 1;
      } else {
        failed += 1;
      }

      console.log(`\n[${status}] ${fileName} :: ${example.id} (${example.title})`);
      console.log(`  - ${result.expectedLabel}: ${result.expectedValue}`);
      console.log(`  - ${result.actualLabel}: ${result.actualValue}`);
      if (!result.ok && result.reason) {
        console.log(`  - 사유: ${result.reason}`);
      }
    }
  }

  console.log(
    `\n검증 완료: 총 ${total}개 예제 (통과 ${passed}개, 실패 ${failed}개)`
  );

  console.log(
    quizFailed === 0
      ? '객관식 검사: 모든 단원 통과'
      : `객관식 검사: ${quizFailed}개 단원에 문제가 있습니다.`
  );

  if (failed > 0 || quizFailed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('검증 스크립트 실행 중 오류가 발생했습니다:', err);
  process.exit(1);
});
