'use client';

import Link from 'next/link';
import type { CategoryData } from '../types/learning';
import { useHydrated, useStudentId, useStudentName } from '../lib/studentName';
import { QuizSection } from './QuizSection';

/** 문제 화면: 브라우저에 저장된 이름·제출 기록을 읽어야 하므로 화면이 준비된 뒤 그린다 */
export function QuizPanel({ category }: { category: CategoryData }) {
  const hydrated = useHydrated();
  const studentName = useStudentName();
  const studentId = useStudentId();

  return (
    <div className="category-view">
      <header className="category-header">
        <span className="category-header__eyebrow">단원 {category.number} · 확인 문제</span>
        <h2 className="category-header__title">{category.title}</h2>
      </header>
      <p className="home-intro">
        개념이 헷갈리면{' '}
        <Link href={`/learn/${category.id}/`}>개념·애니메이션 다시 보기</Link>
      </p>
      {hydrated ? (
        <QuizSection
          key={category.id}
          categoryId={category.id}
          categoryNumber={category.number}
          categoryTitle={category.title}
          quiz={category.quiz}
          studentName={studentName}
          studentId={studentId}
        />
      ) : (
        <p className="home-intro">문제를 불러오는 중…</p>
      )}
    </div>
  );
}
