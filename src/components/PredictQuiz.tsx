'use client';

import { useState } from 'react';

interface PredictQuizProps {
  expectedOutput: string;
  revealed: boolean;
  onReveal: () => void;
}

function normalizeOutput(text: string): string {
  return text.replace(/\r\n/g, '\n').trim();
}

export function PredictQuiz({
  expectedOutput,
  revealed,
  onReveal,
}: PredictQuizProps) {
  const [guess, setGuess] = useState('');
  const [checked, setChecked] = useState(false);

  const isCorrect =
    normalizeOutput(guess) === normalizeOutput(expectedOutput);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setChecked(true);
    onReveal();
  };

  return (
    <div className="predict-quiz">
      <form onSubmit={handleCheck} className="predict-quiz__form">
        <label htmlFor="predict-input" className="predict-quiz__label">
          출력을 예측해 보세요
        </label>
        <textarea
          id="predict-input"
          className="predict-quiz__input"
          rows={2}
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="예상되는 최종 출력 결과를 입력하세요"
        />
        <div className="predict-quiz__actions">
          <button type="submit" className="btn btn--primary btn--sm">
            정답 확인
          </button>
          {!revealed && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onReveal}
            >
              바로 보기
            </button>
          )}
        </div>
      </form>

      {checked && (
        <div
          className={`predict-quiz__feedback ${
            isCorrect
              ? 'predict-quiz__feedback--correct'
              : 'predict-quiz__feedback--wrong'
          }`}
        >
          {isCorrect ? (
            <span>정답입니다!</span>
          ) : (
            <span>
              아쉽습니다. 아래 실제 출력과 비교해 보세요.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
