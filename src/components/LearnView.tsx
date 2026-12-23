'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CategoryData, Example } from '../types/learning';
import { SourceBadge } from './SourceBadge';
import { CodePanel, StepPlayerControls } from './StepPlayer';
import { MemoryDiagram } from './MemoryDiagram';
import { OutputPanel } from './OutputPanel';
import { PredictQuiz } from './PredictQuiz';

interface LearnViewProps {
  category: CategoryData;
}

/** 한 단원의 개념 카드 + 애니메이션 예제 (예제를 열면 3단 실행 화면) */
export function LearnView({ category }: LearnViewProps) {
  const [selectedExample, setSelectedExample] = useState<Example | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [outputRevealed, setOutputRevealed] = useState(false);

  const openExample = (example: Example | null) => {
    setSelectedExample(example);
    setStepIndex(0);
    setOutputRevealed(false);
  };

  if (selectedExample) {
    const currentStep = selectedExample.steps[stepIndex] ?? selectedExample.steps[0];
    const finalOutput =
      selectedExample.steps[selectedExample.steps.length - 1]?.output ?? '';
    return (
      <div className="workspace-view">
        <header className="workspace-header">
          <button type="button" className="btn btn--ghost" onClick={() => openExample(null)}>
            ← 목록으로
          </button>
          <div className="workspace-header__title-group">
            <h2 className="workspace-header__title">{selectedExample.title}</h2>
            <SourceBadge source={selectedExample.source} />
          </div>
        </header>

        <StepPlayerControls
          steps={selectedExample.steps}
          currentStepIndex={stepIndex}
          onStepChange={setStepIndex}
        />

        {currentStep && (
          <div className="three-col-grid">
            <CodePanel code={selectedExample.code} activeLine={currentStep.line} />
            <MemoryDiagram step={currentStep} />
            <section className="panel output-panel" aria-label="출력 패널">
              <header className="panel__header">
                <h3 className="panel__title">출력</h3>
              </header>
              <div className="panel__body output-panel__body">
                <PredictQuiz
                  key={selectedExample.id}
                  expectedOutput={finalOutput}
                  revealed={outputRevealed}
                  onReveal={() => setOutputRevealed(true)}
                />
                <OutputPanel
                  output={currentStep.output}
                  isError={currentStep.isError}
                  hidden={!outputRevealed}
                />
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="category-view">
      <header className="category-header">
        <span className="category-header__eyebrow">단원 {category.number} · 개념과 애니메이션</span>
        <h2 className="category-header__title">{category.title}</h2>
      </header>

      <div className="category-sections">
        {category.concepts.length > 0 && (
          <section className="section-block">
            <h3 className="section-block__heading">개념 설명</h3>
            <div className="card-grid">
              {category.concepts.map((concept) => (
                <article key={concept.id} className="concept-card">
                  <div className="concept-card__header">
                    <h4 className="concept-card__title">{concept.title}</h4>
                    <SourceBadge source={concept.source} />
                  </div>
                  <p className="concept-card__summary">{concept.summary}</p>
                  {concept.bullets && concept.bullets.length > 0 && (
                    <ul className="concept-card__bullets">
                      {concept.bullets.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {concept.codeSnippet && (
                    <pre className="concept-card__code">
                      <code>{concept.codeSnippet}</code>
                    </pre>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {category.examples.length > 0 && (
          <section className="section-block">
            <h3 className="section-block__heading">애니메이션으로 보기</h3>
            <p className="section-block__desc">
              예제를 열고 ▶ 자동 재생을 누르면 코드가 한 줄씩 실행되며 이름공간과
              메모리가 어떻게 바뀌는지 보여 줍니다.
            </p>
            <div className="example-list">
              {category.examples.map((example) => (
                <div key={example.id} className="example-card">
                  <div className="example-card__info">
                    <div className="example-card__title-row">
                      <h4 className="example-card__title">{example.title}</h4>
                      <SourceBadge source={example.source} />
                    </div>
                    <span className="example-card__steps">총 {example.steps.length}단계</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => openExample(example)}
                  >
                    ▶ 애니메이션 보기
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="next-step">
          <Link href="/quiz/" className="btn btn--play">
            다 봤어요 → 퀴즈 풀기
          </Link>
        </div>
      </div>
    </div>
  );
}
