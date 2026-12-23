'use client';

import { useSyncExternalStore } from 'react';
import { QUIZ_SETS, getSetByNumber, type QuizSet } from '../content/quizSets';
import { SetQuizPanel } from './SetQuizPanel';

const SESSION_SET_KEY = 'fx-assigned-set';
const noop = () => () => {};
let cachedClientSet: QuizSet | null = null;

function pickOrLoadAssignedSet(): QuizSet {
  if (cachedClientSet) return cachedClientSet;

  try {
    const raw = sessionStorage.getItem(SESSION_SET_KEY);
    const num = raw ? Number(raw) : NaN;
    const existing = Number.isInteger(num) ? getSetByNumber(num) : undefined;
    if (existing) {
      cachedClientSet = existing;
      return existing;
    }
  } catch {
    // sessionStorage를 쓸 수 없으면 메모리 캐시만 사용
  }

  const picked = QUIZ_SETS[Math.floor(Math.random() * QUIZ_SETS.length)] ?? QUIZ_SETS[0];
  cachedClientSet = picked;
  try {
    sessionStorage.setItem(SESSION_SET_KEY, String(picked.number));
  } catch {
    // 무시
  }
  return picked;
}

/**
 * 기본 퀴즈 주소(/quiz/)로 들어온 학생에게 6개 세트(1~6번) 중 하나를 무작위로 배정한다.
 * 서버 렌더링에서는 1번 세트를 먼저 그려 화면이 비어 보이지 않게 하고,
 * 브라우저에서는 배정된 세트로 즉시 동기화한다.
 */
export function RandomSetQuizPanel() {
  const assignedSet = useSyncExternalStore(
    noop,
    pickOrLoadAssignedSet,
    () => QUIZ_SETS[0]
  );

  return <SetQuizPanel set={assignedSet} />;
}
