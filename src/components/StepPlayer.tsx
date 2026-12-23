'use client';

import { useEffect, useState } from 'react';

/** 자동 재생 때 한 단계에 머무는 시간 (밀리초) */
const AUTO_PLAY_MS = 1800;
import type { Step } from '../types/learning';

interface StepPlayerControlsProps {
  steps: Step[];
  currentStepIndex: number;
  onStepChange: (index: number) => void;
}

export function StepPlayerControls({
  steps,
  currentStepIndex,
  onStepChange,
}: StepPlayerControlsProps) {
  const total = steps.length;
  const currentStep = steps[currentStepIndex];
  const [playing, setPlaying] = useState(false);

  // 마지막 단계에 닿으면 자동 재생은 저절로 멈춘 것으로 본다
  const isPlaying = playing && currentStepIndex < total - 1;

  // 자동 재생: 일정 시간마다 다음 단계로
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(
      () => onStepChange(currentStepIndex + 1),
      AUTO_PLAY_MS
    );
    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStepIndex, onStepChange]);

  const togglePlay = () => {
    if (isPlaying) {
      setPlaying(false);
      return;
    }
    if (currentStepIndex >= total - 1) onStepChange(0);
    setPlaying(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onStepChange(Math.max(0, currentStepIndex - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onStepChange(Math.min(total - 1, currentStepIndex + 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStepIndex, total, onStepChange]);

  return (
    <div className="step-player">
      <div className="step-player__controls">
        <div className="step-player__buttons">
          <button
            type="button"
            className="btn btn--play"
            onClick={togglePlay}
          >
            {isPlaying ? '⏸ 멈춤' : '▶ 자동 재생'}
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              setPlaying(false);
              onStepChange(0);
            }}
            disabled={currentStepIndex === 0}
          >
            처음으로
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              setPlaying(false);
              onStepChange(Math.max(0, currentStepIndex - 1));
            }}
            disabled={currentStepIndex === 0}
          >
            ← 이전
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setPlaying(false);
              onStepChange(Math.min(total - 1, currentStepIndex + 1));
            }}
            disabled={currentStepIndex >= total - 1}
          >
            다음 →
          </button>
        </div>
        <div className="step-player__meta">
          <span className="step-player__counter">
            단계 {currentStepIndex + 1} / {total}
          </span>
          <span className="step-player__hint">키보드 ← → 이동 가능</span>
        </div>
      </div>

      {currentStep && (
        <div
          key={currentStepIndex}
          className="step-player__note"
          role="status"
          aria-live="polite"
        >
          <span className="step-player__note-label">설명</span>
          <p className="step-player__note-text">{currentStep.note}</p>
        </div>
      )}
    </div>
  );
}

interface CodePanelProps {
  code: string;
  activeLine: number;
}

export function CodePanel({ code, activeLine }: CodePanelProps) {
  const lines = code.split('\n');

  return (
    <section className="panel code-panel" aria-label="코드 패널">
      <header className="panel__header">
        <h3 className="panel__title">코드</h3>
        {activeLine > 0 && (
          <span className="panel__sub">현재 실행 줄: {activeLine}행</span>
        )}
      </header>
      <div className="panel__body code-panel__body">
        <pre className="code-block">
          {lines.map((lineText, idx) => {
            const lineNumber = idx + 1;
            const isActive = lineNumber === activeLine;
            return (
              <div
                key={lineNumber}
                className={`code-line ${isActive ? 'code-line--active' : ''}`}
              >
                <span className="code-line__marker" aria-hidden="true">
                  {isActive ? '▶' : ''}
                </span>
                <span className="code-line__num">{lineNumber}</span>
                <code className="code-line__text">
                  {lineText.length > 0 ? lineText : ' '}
                </code>
              </div>
            );
          })}
        </pre>
      </div>
    </section>
  );
}
