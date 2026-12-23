'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { categories } from '../content';
import { StudentFields } from './StudentFields';
import { SourceBadge } from './SourceBadge';
import { SHOW_QUESTION_BANK } from '../content/quizSets';

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar" aria-label="단원 목차">
      <Link href="/" className="sidebar__brand">
        <h1 className="sidebar__title">파이썬 함수 학습</h1>
        <p className="sidebar__subtitle">애니메이션으로 보고 · 5문제로 확인</p>
      </Link>

      <StudentFields variant="sidebar" />

      <nav className="sidebar__nav">
        {categories.map((cat) => {
          const learnHref = `/learn/${cat.id}/`;
          const isActive =
            pathname === learnHref ||
            pathname === learnHref.slice(0, -1);
          return (
            <div
              key={cat.id}
              className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
            >
              <Link href={learnHref} className="nav-item__main">
                <span className="nav-item__num">{cat.number}</span>
                <span className="nav-item__label">{cat.title}</span>
              </Link>
            </div>
          );
        })}

        <Link
          href="/quiz/"
          className={`nav-item sidebar__quiz-link ${
            pathname.startsWith('/quiz') ? 'nav-item--active' : ''
          }`}
        >
          <span className="nav-item__num">Q</span>
          <span className="nav-item__label">퀴즈창</span>
        </Link>

        {SHOW_QUESTION_BANK && (
        <Link
          href="/bank/"
          className={`nav-item sidebar__bank-link ${
            pathname.startsWith('/bank') ? 'nav-item--active' : ''
          }`}
        >
          <span className="nav-item__num">B</span>
          <span className="nav-item__label">문제 은행 (전체 문항)</span>
        </Link>
        )}
      </nav>

      <div className="sidebar__legend">
        <div className="legend-row">
          <SourceBadge source="강의" />
          <span>강의 슬라이드 확인 내용</span>
        </div>
        <div className="legend-row">
          <SourceBadge source="보충" />
          <span>강의 외 보충 설명</span>
        </div>
      </div>
    </aside>
  );
}
