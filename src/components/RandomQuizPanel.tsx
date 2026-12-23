'use client';

import { useState } from 'react';
import Link from 'next/link';
import { categories } from '../content';
import type { QuizQuestion } from '../types/learning';
import { useHydrated, useStudentId, useStudentName } from '../lib/studentName';
import { QuizSection } from './QuizSection';

const RANDOM_QUIZ_ID = 'random-all';

interface PickedQuiz {
  quiz: QuizQuestion[];
  topicLabels: Record<string, string>;
}

function buildTopicLabels(): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const cat of categories) {
    const label = `주제 ${cat.number} · ${cat.title}`;
    for (const q of cat.quiz) {
      labels[q.id] = label;
    }
  }
  return labels;
}

const ALL_TOPIC_LABELS = buildTopicLabels();

function loadSubmittedQuestionIds(studentId: string): string[] | null {
  const trimmed = studentId.trim();
  if (!trimmed) return null;
  try {
    const raw = localStorage.getItem(`fx-submitted:${RANDOM_QUIZ_ID}:${trimmed}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { questionIds?: string[] };
    return Array.isArray(parsed.questionIds) && parsed.questionIds.length > 0
      ? parsed.questionIds
      : null;
  } catch {
    return null;
  }
}

function pickOnePerTopic(savedIds?: string[] | null): PickedQuiz {
  if (savedIds && savedIds.length > 0) {
    const byId = new Map<string, QuizQuestion>();
    for (const cat of categories) {
      for (const q of cat.quiz) {
        byId.set(q.id, q);
      }
    }
    const restored = savedIds
      .map((id) => byId.get(id))
      .filter((q): q is QuizQuestion => Boolean(q));
    if (restored.length > 0) {
      return { quiz: restored, topicLabels: ALL_TOPIC_LABELS };
    }
  }

  const quiz: QuizQuestion[] = [];
  for (const cat of categories) {
    if (cat.quiz.length === 0) continue;
    const idx = Math.floor(Math.random() * cat.quiz.length);
    quiz.push(cat.quiz[idx]);
  }
  return { quiz, topicLabels: ALL_TOPIC_LABELS };
}

function RandomQuizBody({
  studentName,
  studentId,
}: {
  studentName: string;
  studentId: string;
}) {
  const savedIds = loadSubmittedQuestionIds(studentId);
  const [rollCount, setRollCount] = useState(0);
  const [picked, setPicked] = useState<PickedQuiz>(() => pickOnePerTopic(savedIds));

  const isAlreadySubmitted = savedIds !== null;

  const handleReroll = () => {
    setPicked(pickOnePerTopic());
    setRollCount((c) => c + 1);
  };

  return (
    <>
      <div className="quiz-toolbar">
        <p className="home-intro">
          {categories.length}개 주제에서 1문제씩 무작위로 배정되었습니다. 왼쪽에 이름과
          학번을 입력하고 모든 문제를 고른 뒤 제출하세요. 개념이 헷갈리면{' '}
          <Link href="/learn/">학습창에서 다시 보기</Link>.
        </p>
        {!isAlreadySubmitted && (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={handleReroll}
          >
            새 문제 다시 뽑기
          </button>
        )}
      </div>

      <QuizSection
        key={`${RANDOM_QUIZ_ID}-${rollCount}`}
        categoryId={RANDOM_QUIZ_ID}
        categoryNumber={0}
        categoryTitle="주제별 랜덤 퀴즈"
        quiz={picked.quiz}
        studentName={studentName}
        studentId={studentId}
        topicLabels={picked.topicLabels}
      />
    </>
  );
}

/** 주제마다 1문제씩 무작위로 배정해 보여 주는 퀴즈창 */
export function RandomQuizPanel() {
  const hydrated = useHydrated();
  const studentName = useStudentName();
  const studentId = useStudentId();

  return (
    <div className="category-view">
      <header className="category-header">
        <span className="category-header__eyebrow">퀴즈창 · 주제별 랜덤 배정</span>
        <h2 className="category-header__title">
          주제별 확인 퀴즈 ({categories.length}문항)
        </h2>
      </header>
      {hydrated ? (
        <RandomQuizBody studentName={studentName} studentId={studentId} />
      ) : (
        <p className="home-intro">주제별 문제를 무작위로 불러오는 중…</p>
      )}
    </div>
  );
}
