'use client';

import Link from 'next/link';
import { categories } from '../content';
import { SHOW_QUESTION_BANK } from '../content/quizSets';
import { StudentFields } from './StudentFields';

/**
 * 남색 배경과 흰색 타이포그래피로 구성된 표지 페이지.
 * 학생 이름을 입력한 뒤 '학습창'과 '퀴즈창'으로 각각 바로 들어갈 수 있다.
 */
export function CoverPage() {
  const totalConcepts = categories.reduce((sum, cat) => sum + cat.concepts.length, 0);
  const totalExamples = categories.reduce((sum, cat) => sum + cat.examples.length, 0);
  const totalQuiz = categories.reduce((sum, cat) => sum + cat.quiz.length, 0);

  return (
    <div className="cover">
      <div className="cover__container">
        <header className="cover__hero">
          <span className="cover__eyebrow">파이썬 6~7장 · 함수</span>
          <h1 className="cover__title">파이썬 함수 학습</h1>
          <p className="cover__subtitle">
            핵심 개념과 실행 애니메이션으로 원리를 익히고,
            <br className="cover__br" />
            단원마다 한 문제씩 담긴 퀴즈로 실력을 확인하세요.
          </p>
        </header>

        <div className="cover__entry">
          <StudentFields variant="cover" />
        </div>

        <section className="cover__doors" aria-label="학습창과 퀴즈창 선택">
          <Link href="/learn/" className="cover__door cover__door--learn">
            <div className="cover__door-top">
              <span className="cover__door-badge">01 · LEARN</span>
              <span className="cover__door-meta">
                {categories.length}개 단원 · 개념 {totalConcepts} · 애니메이션 {totalExamples}
              </span>
            </div>
            <h2 className="cover__door-title">학습창</h2>
            <p className="cover__door-desc">
              단원별 개념 설명을 읽고, 코드가 한 줄씩 실행되며 메모리와 이름공간이 바뀌는 과정을 애니메이션으로 확인합니다.
            </p>
            <span className="cover__door-cta">
              학습창 들어가기 <span aria-hidden="true">→</span>
            </span>
          </Link>

          <Link href="/quiz/" className="cover__door cover__door--quiz">
            <div className="cover__door-top">
              <span className="cover__door-badge">02 · QUIZ</span>
              <span className="cover__door-meta">
                단원별 1문제 · 총 {categories.length}문항
              </span>
            </div>
            <h2 className="cover__door-title">퀴즈창</h2>
            <p className="cover__door-desc">
              {categories.length}개 단원에서 한 문제씩 뽑은 퀴즈를 풀고, 제출 즉시 채점과 해설을 확인합니다.
            </p>
            <span className="cover__door-cta">
              퀴즈창 들어가기 <span aria-hidden="true">→</span>
            </span>
          </Link>

          {SHOW_QUESTION_BANK && (
          <Link href="/bank/" className="cover__door cover__door--bank">
            <div className="cover__door-top">
              <span className="cover__door-badge">03 · BANK</span>
              <span className="cover__door-meta">
                전체 수록 · 총 {totalQuiz}문항
              </span>
            </div>
            <h2 className="cover__door-title">문제 은행</h2>
            <p className="cover__door-desc">
              모든 주제의 문제를 한곳에서 검색·필터링하고, 필요할 때 정답과 해설을 펼쳐 복습합니다.
            </p>
            <span className="cover__door-cta">
              문제 은행 들어가기 <span aria-hidden="true">→</span>
            </span>
          </Link>
          )}
        </section>
      </div>
    </div>
  );
}
