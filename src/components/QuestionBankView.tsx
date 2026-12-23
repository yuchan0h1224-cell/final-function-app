'use client';

import { useMemo, useState } from 'react';
import { categories } from '../content';
import type { QuizQuestion } from '../types/learning';

interface BankItem {
  index: number;
  categoryId: string;
  categoryNumber: number;
  categoryTitle: string;
  question: QuizQuestion;
}

const CHOICE_MARKS = ['①', '②', '③', '④'];

const ALL_ITEMS: BankItem[] = (() => {
  const list: BankItem[] = [];
  let idx = 1;
  for (const cat of categories) {
    for (const q of cat.quiz) {
      list.push({
        index: idx++,
        categoryId: cat.id,
        categoryNumber: cat.number,
        categoryTitle: cat.title,
        question: q,
      });
    }
  }
  return list;
})();

/** 전체 단원의 모든 문제를 주제별로 필터링·검색하고 정답/해설을 확인할 수 있는 문제 은행 */
export function QuestionBankView() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const inQuestion = item.question.question.toLowerCase().includes(q);
      const inCode = item.question.code?.toLowerCase().includes(q) ?? false;
      const inChoices = item.question.choices.some((c) => c.toLowerCase().includes(q));
      const inTopic = item.categoryTitle.toLowerCase().includes(q);
      return inQuestion || inCode || inChoices || inTopic;
    });
  }, [selectedCategory, query]);

  const toggleItemAnswer = (id: string) => {
    setRevealedIds((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? showAllAnswers),
    }));
  };

  const handleToggleAll = () => {
    const next = !showAllAnswers;
    setShowAllAnswers(next);
    setRevealedIds({});
  };

  return (
    <div className="category-view bank-view">
      <header className="category-header bank-header">
        <div>
          <span className="category-header__eyebrow">문제 은행 · 전체 문항</span>
          <h2 className="category-header__title">
            전체 문제 은행 ({ALL_ITEMS.length}문항)
          </h2>
        </div>
        <button
          type="button"
          className={`btn btn--sm ${showAllAnswers ? 'btn--primary' : 'btn--secondary'}`}
          onClick={handleToggleAll}
        >
          {showAllAnswers ? '정답·해설 모두 숨기기' : '정답·해설 모두 보기'}
        </button>
      </header>

      <div className="bank-controls">
        <div className="bank-search">
          <input
            type="search"
            className="bank-search__input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="문제 내용, 파이썬 코드, 보기 키워드로 검색…"
            aria-label="문제 검색"
          />
          {query && (
            <button
              type="button"
              className="bank-search__clear"
              onClick={() => setQuery('')}
            >
              지우기
            </button>
          )}
        </div>

        <div className="bank-filters" role="tablist" aria-label="주제별 필터">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            className={`bank-filter-btn ${
              selectedCategory === 'all' ? 'bank-filter-btn--active' : ''
            }`}
            onClick={() => setSelectedCategory('all')}
          >
            전체 ({ALL_ITEMS.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              className={`bank-filter-btn ${
                selectedCategory === cat.id ? 'bank-filter-btn--active' : ''
              }`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.number}. {cat.title} ({cat.quiz.length})
            </button>
          ))}
        </div>
      </div>

      <div className="bank-summary">
        표시 중: <strong>{filtered.length}</strong>문항
      </div>

      {filtered.length === 0 ? (
        <div className="bank-empty">
          검색 조건에 맞는 문제가 없습니다. 검색어나 주제 필터를 확인해 주세요.
        </div>
      ) : (
        <ol className="quiz-list bank-list">
          {filtered.map((item) => {
            const { question: q } = item;
            const isRevealed = revealedIds[q.id] ?? showAllAnswers;
            return (
              <li key={q.id} className="quiz-card bank-card">
                <div className="bank-card__top">
                  <div className="bank-card__meta">
                    <span className="quiz-card__topic">
                      주제 {item.categoryNumber} · {item.categoryTitle}
                    </span>
                    <span className="bank-card__id">문항 #{item.index}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm bank-card__toggle"
                    onClick={() => toggleItemAnswer(q.id)}
                  >
                    {isRevealed ? '정답 숨기기' : '정답 보기'}
                  </button>
                </div>

                <p className="quiz-card__question">
                  <span className="quiz-card__no">Q{item.index}.</span> {q.question}
                </p>

                {q.code && (
                  <pre className="quiz-card__code">
                    <code>{q.code}</code>
                  </pre>
                )}

                <div className="bank-choices">
                  {q.choices.map((choice, ci) => {
                    const num = ci + 1;
                    const isCorrect = isRevealed && num === q.answer;
                    return (
                      <div
                        key={num}
                        className={`quiz-choice bank-choice ${
                          isCorrect ? 'quiz-choice--correct' : ''
                        }`}
                      >
                        <span className="quiz-choice__mark">{CHOICE_MARKS[ci]}</span>
                        <span className="quiz-choice__text">{choice}</span>
                        {isCorrect && <span className="bank-choice__badge">정답</span>}
                      </div>
                    );
                  })}
                </div>

                {isRevealed && (
                  <p className="quiz-card__explain quiz-card__explain--ok">
                    <strong>해설:</strong> {q.explanation}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
