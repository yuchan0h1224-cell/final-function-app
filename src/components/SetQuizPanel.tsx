'use client';

import Link from 'next/link';
import { TOPIC_LABELS, questionsOf, type QuizSet } from '../content/quizSets';
import { useStudentId, useStudentName } from '../lib/studentName';
import { QuizSection } from './QuizSection';

/**
 * 고정 세트(시험지) 퀴즈 화면.
 * 세트 번호는 학생에게 보여 주지 않고 시트로 보낼 때만 쓴다.
 */
export function SetQuizPanel({ set }: { set: QuizSet }) {
  const studentName = useStudentName();
  const studentId = useStudentId();
  const quiz = questionsOf(set);

  return (
    <div className="category-view">
      <header className="category-header">
        <span className="category-header__eyebrow">퀴즈창</span>
        <h2 className="category-header__title">함수 확인 퀴즈 ({quiz.length}문항)</h2>
      </header>
      <p className="home-intro">
        객관식 {quiz.length}문제, 문제당 20점입니다. 왼쪽에 이름·학번·학과를 입력하고 모든 문제를
        고른 뒤, 아래에 웹앱 칭찬 코멘트 2개를 적고 제출하세요. 개념이 헷갈리면 <Link href="/learn/">학습창에서 다시 보기</Link>.
      </p>
      <QuizSection
        key={`set-${set.number}`}
        categoryId={`set-${set.number}`}
        categoryNumber={set.number}
        categoryTitle={`시트 ${set.number}`}
        setNumber={set.number}
        quiz={quiz}
        studentName={studentName}
        studentId={studentId}
        topicLabels={TOPIC_LABELS}
      />
    </div>
  );
}
