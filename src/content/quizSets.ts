import type { QuizQuestion } from '../types/learning';
import { categories } from './index';

/**
 * 시험지(세트) 구성 — 30문제(6단원 × 5문제)를 5문제짜리 세트 6개로 고정해서 나눈다.
 *   (기말과제 조건: 객관식 5문제, 문제당 20점)
 * - 세트마다 서로 다른 5개 단원에서 1문제씩 들어간다.
 * - 단원 안 문제 위치를 세트마다 한 칸씩 밀어서 쉬운 문제·어려운 문제가 한 세트에 몰리지 않게 했다.
 *   30문제가 정확히 한 번씩 쓰인다.
 * - 세트 번호는 학생 화면에 보이지 않고, 제출할 때 구글 시트 "세트 번호" 칸에만 기록된다.
 *
 * ■ 선생님이 세트를 정하는 방법 (둘 중 하나)
 * 1. 기본 퀴즈 주소(/quiz/)로 낼 세트: 아래 ACTIVE_SET 숫자만 바꾸고 다시 배포한다.
 * 2. 반·조마다 다른 세트를 낼 때: 세트별 전용 주소 /quiz/s/<code>/ 를 나눠 준다.
 *    (주소에는 세트 번호 대신 아무 뜻 없는 글자 code만 보인다)
 */
export const ACTIVE_SET = 1;

/**
 * 문제 은행(/bank/)은 30문제의 정답·해설을 모두 보여 준다.
 * 다른 학생들이 문제를 푸는 기간(12/24~12/25)에는 false로 두고, 끝난 뒤 true로 바꿔 다시 배포한다.
 */
export const SHOW_QUESTION_BANK = false;

export interface QuizSet {
  number: number;
  /** 세트 전용 주소에 쓰는 글자 (/quiz/s/<code>/) */
  code: string;
  questionIds: string[];
}

export const QUIZ_SETS: QuizSet[] = [
  { number: 1, code: 'ca4ajv', questionIds: ['q1-1', 'q3-5', 'q4-4', 'q5-3', 'q6-2'] },
  { number: 2, code: 'hcuqzr', questionIds: ['q1-2', 'q2-1', 'q4-5', 'q5-4', 'q6-3'] },
  { number: 3, code: '8y4dqg', questionIds: ['q1-3', 'q2-2', 'q3-1', 'q5-5', 'q6-4'] },
  { number: 4, code: 'f5vxve', questionIds: ['q1-4', 'q2-3', 'q3-2', 'q4-1', 'q6-5'] },
  { number: 5, code: 'bttya3', questionIds: ['q1-5', 'q2-4', 'q3-3', 'q4-2', 'q5-1'] },
  { number: 6, code: 't6wq68', questionIds: ['q2-5', 'q3-4', 'q4-3', 'q5-2', 'q6-1'] },
];

const QUESTION_BY_ID = new Map<string, QuizQuestion>();
/** 문제 ID → "단원 N · 제목" (문제 카드 위 작은 표시와 시트 통계에 쓴다) */
export const TOPIC_LABELS: Record<string, string> = {};
for (const cat of categories) {
  for (const q of cat.quiz) {
    QUESTION_BY_ID.set(q.id, q);
    TOPIC_LABELS[q.id] = `단원 ${cat.number} · ${cat.title}`;
  }
}

export function getSetByNumber(n: number): QuizSet | undefined {
  return QUIZ_SETS.find((s) => s.number === n);
}

export function getSetByCode(code: string): QuizSet | undefined {
  return QUIZ_SETS.find((s) => s.code === code);
}

export function questionsOf(set: QuizSet): QuizQuestion[] {
  return set.questionIds.map((id) => {
    const q = QUESTION_BY_ID.get(id);
    if (!q) throw new Error(`세트 ${set.number}: 문제 ${id}를 찾을 수 없습니다.`);
    return q;
  });
}
