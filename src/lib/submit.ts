import type { QuizQuestion } from '../types/learning';

/**
 * 구글 Apps Script 웹 앱 주소.
 * - 내 PC에서 실행할 때: 프로젝트 폴더의 .env.local 파일에 NEXT_PUBLIC_SHEET_ENDPOINT=주소
 * - GitHub Pages 배포 때: 저장소 Settings → Secrets and variables → Actions의
 *   NEXT_PUBLIC_SHEET_ENDPOINT 값이 빌드에 들어간다.
 * 주소를 코드에 직접 적지 않으므로 저장소에는 남지 않는다.
 */
export const SHEET_ENDPOINT: string = (process.env.NEXT_PUBLIC_SHEET_ENDPOINT ?? '').trim();

export interface AnswerRecord {
  /** 문제 번호 (1부터) */
  no: number;
  /** 학생이 고른 보기 번호 (1~4) */
  chosen: number;
  /** 정답 보기 번호 (1~4) */
  correct: number;
  isCorrect: boolean;
}

export interface QuizResult {
  answers: AnswerRecord[];
  correctCount: number;
  total: number;
  /** 100점 만점 점수 (소수점 없음) */
  score: number;
}

export function gradeQuiz(
  quiz: QuizQuestion[],
  chosen: Record<string, number>
): QuizResult {
  const answers = quiz.map((q, i) => {
    const pick = chosen[q.id] ?? 0;
    return {
      no: i + 1,
      chosen: pick,
      correct: q.answer,
      isCorrect: pick === q.answer,
    };
  });
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const total = quiz.length;
  return {
    answers,
    correctCount,
    total,
    score: total === 0 ? 0 : Math.round((correctCount / total) * 100),
  };
}

export interface SubmittedAnswer extends AnswerRecord {
  questionId: string;
  /** 어느 단원(주제)의 문제인지 */
  topic: string;
  question: string;
}

export interface SubmissionPayload extends Omit<QuizResult, 'answers'> {
  answers: SubmittedAnswer[];
  name: string;
  /** 학번 */
  studentId: string;
  /** 학과 */
  department: string;
  /** 웹앱 칭찬 코멘트 2개 */
  comments: [string, string];
  categoryId: string;
  categoryNumber: number;
  categoryTitle: string;
  /** 세트(시험지) 번호. 세트 퀴즈가 아니면 0 */
  setNumber: number;
  submittedAt: string;
}

/**
 * 결과를 구글 시트(Apps Script 웹 앱)로 보낸다.
 * 1) 먼저 일반 요청으로 보내고 Apps Script의 답({ ok, error })을 읽는다.
 *    → 시트 쪽 오류(시트 연결 안 됨 등)를 화면에 그대로 보여 줄 수 있다.
 *    (text/plain으로 보내야 사전 요청(preflight) 없이 바로 전달된다.)
 * 2) 브라우저가 답을 읽지 못하게 막히면(접근 권한 문제 등) no-cors로 한 번 더 보내고
 *    confirmed: false 를 돌려준다. (저장 여부는 시트에서 확인해야 한다)
 * Apps Script가 ok: false 로 답하면 그 오류 문장으로 예외를 던진다.
 */
export async function sendToSheet(payload: SubmissionPayload): Promise<{ confirmed: boolean }> {
  if (!SHEET_ENDPOINT) {
    throw new Error('구글 시트 주소(NEXT_PUBLIC_SHEET_ENDPOINT)가 설정되지 않았습니다.');
  }
  const body = JSON.stringify(payload);
  let reply: { ok?: boolean; error?: string } | null = null;
  try {
    const res = await fetch(SHEET_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
    });
    const text = await res.text();
    try {
      reply = JSON.parse(text) as { ok?: boolean; error?: string };
    } catch {
      console.error('[시트 전송] Apps Script 응답이 JSON이 아닙니다:', res.status, text.slice(0, 300));
      throw new Error(
        `Apps Script가 예상과 다른 응답을 보냈습니다 (HTTP ${res.status}). 웹 앱 배포의 액세스 권한이 "모든 사용자"인지 확인하세요.`
      );
    }
  } catch (err) {
    if (reply === null && err instanceof TypeError) {
      // 답을 읽을 수 없는 경우: 데이터만 보내 둔다
      console.warn('[시트 전송] 응답을 읽지 못해 no-cors로 다시 보냅니다:', err);
      await fetch(SHEET_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body,
      });
      return { confirmed: false };
    }
    throw err;
  }
  if (!reply.ok) {
    console.error('[시트 전송] Apps Script 오류:', reply.error);
    throw new Error(`구글 시트 저장 실패: ${reply.error ?? '알 수 없는 오류'}`);
  }
  return { confirmed: true };
}
