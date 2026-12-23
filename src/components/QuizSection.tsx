'use client';

import { useState } from 'react';
import type { QuizQuestion } from '../types/learning';
import { isValidStudentId, useStudentDept } from '../lib/studentName';
import {
  SHEET_ENDPOINT,
  gradeQuiz,
  sendToSheet,
  type QuizResult,
} from '../lib/submit';

interface QuizSectionProps {
  categoryId: string;
  categoryNumber: number;
  categoryTitle: string;
  quiz: QuizQuestion[];
  studentName: string;
  /** 학번 (숫자). 중복 제출 확인은 학번 + 단원(세트) 기준 */
  studentId: string;
  topicLabels?: Record<string, string>;
  /** 세트 퀴즈일 때 세트 번호 (학생에게는 보이지 않고 시트에만 기록) */
  setNumber?: number;
}

type SendStatus = 'idle' | 'sending' | 'sent' | 'unconfirmed' | 'failed' | 'no-endpoint';

interface SavedSubmission {
  questionIds?: string[];
  chosen: Record<string, number>;
  comments?: [string, string];
  result: QuizResult;
  status: SendStatus;
}

const CHOICE_MARKS = ['①', '②', '③', '④'];
const COMMENT_MAX = 300;

// 같은 학번으로 같은 단원을 다시 내지 못하도록 이 브라우저에 제출 기록을 남긴다
function storageKey(categoryId: string, studentId: string) {
  return `fx-submitted:${categoryId}:${studentId}`;
}

function loadSaved(categoryId: string, studentId: string): SavedSubmission | null {
  if (!studentId) return null;
  try {
    const raw = localStorage.getItem(storageKey(categoryId, studentId));
    return raw ? (JSON.parse(raw) as SavedSubmission) : null;
  } catch {
    return null;
  }
}

export function QuizSection({
  categoryId,
  categoryNumber,
  categoryTitle,
  quiz,
  studentName,
  studentId,
  topicLabels,
  setNumber,
}: QuizSectionProps) {
  const name = studentName.trim();
  const dept = useStudentDept().trim();
  const sid = studentId.trim();
  const sidOk = isValidStudentId(sid);
  // 처음 열 때, 이 학번으로 이 단원을 이미 제출했는지 확인한다.
  // (단원·학번이 바뀌면 부모에서 key로 새로 만든다)
  const [saved] = useState(() => (sidOk ? loadSaved(categoryId, sid) : null));
  const [chosen, setChosen] = useState<Record<string, number>>(saved?.chosen ?? {});
  const [result, setResult] = useState<QuizResult | null>(saved?.result ?? null);
  const [status, setStatus] = useState<SendStatus>(saved?.status ?? 'idle');
  const [sendError, setSendError] = useState('');
  // 웹앱 칭찬 코멘트 2개 (선택 입력)
  const [comments, setComments] = useState<[string, string]>(saved?.comments ?? ['', '']);
  // 화면을 연 뒤에 학번을 입력했는데 그 학번으로 이미 낸 기록이 있을 때 보여 줄 결과
  const [duplicate, setDuplicate] = useState<QuizResult | null>(null);

  const submitted = result !== null;
  const answeredCount = quiz.filter((q) => chosen[q.id]).length;
  // 1단계(문제) → 2단계(마지막 페이지: 칭찬 코멘트) → 제출
  const [stage, setStage] = useState<'questions' | 'comments'>('questions');
  const canGoNext = !submitted && answeredCount === quiz.length;
  const canSubmit = canGoNext;
  const showComments = stage === 'comments' || submitted;

  const goTo = (next: 'questions' | 'comments') => {
    setStage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = (next: SavedSubmission) => {
    if (!sidOk) return;
    try {
      localStorage.setItem(storageKey(categoryId, sid), JSON.stringify(next));
    } catch {
      // 저장소를 쓸 수 없는 환경이면 무시
    }
  };

  const send = async (graded: QuizResult) => {
    const questionIds = quiz.map((q) => q.id);
    if (!SHEET_ENDPOINT) {
      setStatus('no-endpoint');
      save({ questionIds, chosen, comments, result: graded, status: 'no-endpoint' });
      return;
    }
    setStatus('sending');
    try {
      const { confirmed } = await sendToSheet({
        ...graded,
        // 문제마다 어떤 문제였는지도 같이 보낸다 (통계 시트가 문제 ID로 모은다)
        answers: graded.answers.map((a, i) => ({
          ...a,
          questionId: quiz[i].id,
          topic: setNumber && setNumber > 0
            ? `시트 ${setNumber}`
            : (topicLabels?.[quiz[i].id] ?? `${categoryNumber}. ${categoryTitle}`),
          question: quiz[i].question,
        })),
        name: combinedName,
        studentId: sid,
        department: dept || '미입력',
        comments: [comments[0].trim(), comments[1].trim()],
        categoryId,
        categoryNumber,
        categoryTitle,
        setNumber: setNumber ?? 0,
        submittedAt: new Date().toISOString(),
      });
      const next: SendStatus = confirmed ? 'sent' : 'unconfirmed';
      setStatus(next);
      save({ questionIds, chosen, comments, result: graded, status: next });
    } catch (err) {
      setSendError(err instanceof Error ? err.message : String(err));
      setStatus('failed');
      save({ questionIds, chosen, comments, result: graded, status: 'failed' });
    }
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    if (sidOk) {
      const already = loadSaved(categoryId, sid);
      if (already) {
        setDuplicate(already.result);
        return;
      }
    }
    const graded = gradeQuiz(quiz, chosen);
    setResult(graded);
    void send(graded);
  };

  if (quiz.length === 0) return null;

  const combinedName = [name, sid, dept].filter(Boolean).join(' / ') || '미입력';

  const commentPage = (
    <section className="quiz-comments" aria-label="웹앱 칭찬 코멘트">
      <span className="quiz-comments__step">마지막 단계</span>
      <h3 className="section-block__heading">웹앱 칭찬 코멘트 2개</h3>
      <p className="quiz-comments__intro">
        이 웹앱에서 좋았던 점을 두 가지 적어 주세요. 문제 답안과 함께 구글 시트에 저장됩니다.
      </p>
      {[0, 1].map((i) => (
        <label key={i} className="quiz-comments__field">
          <span className="quiz-comments__label">칭찬 코멘트 {i + 1}</span>
          <textarea
            className="quiz-comments__input"
            rows={3}
            maxLength={COMMENT_MAX}
            value={comments[i]}
            disabled={submitted}
            placeholder={
              i === 0
                ? '예: 애니메이션 덕분에 return이 어떻게 값을 돌려주는지 잘 보였어요.'
                : '예: 문제가 눈으로 보고 풀 수 있어서 부담이 없었어요.'
            }
            onChange={(e) =>
              setComments((prev) => {
                const next: [string, string] = [prev[0], prev[1]];
                next[i] = e.target.value;
                return next;
              })
            }
          />
          <span className="quiz-comments__count">
            {comments[i].length} / {COMMENT_MAX}
          </span>
        </label>
      ))}
    </section>
  );

  return (
    <section className="section-block quiz-section" aria-label="확인 문제">
      {stage === 'comments' && !submitted ? (
        commentPage
      ) : (
        <>
          <div className="quiz-section__head">
            <h3 className="section-block__heading">
              객관식 {quiz.length}문제 · 문제당 {Math.round(100 / quiz.length)}점
            </h3>
            <span className="quiz-section__progress">
              {answeredCount} / {quiz.length} 선택함
            </span>
          </div>

          <ol className="quiz-list">
            {quiz.map((q, qi) => {
              const pick = chosen[q.id];
              const topic = topicLabels?.[q.id];
              return (
                <li key={q.id} className="quiz-card">
                  {topic && <span className="quiz-card__topic">{topic}</span>}
                  <p className="quiz-card__question">
                    <span className="quiz-card__no">문제 {qi + 1}.</span> {q.question}
                  </p>
                  {q.code && (
                    <pre className="quiz-card__code">
                      <code>{q.code}</code>
                    </pre>
                  )}
                  <div className="quiz-choices" role="radiogroup">
                    {q.choices.map((choice, ci) => {
                      const num = ci + 1;
                      const isPicked = pick === num;
                      let state = '';
                      if (submitted) {
                        if (num === q.answer) state = 'quiz-choice--correct';
                        else if (isPicked) state = 'quiz-choice--wrong';
                      } else if (isPicked) {
                        state = 'quiz-choice--picked';
                      }
                      return (
                        <label key={num} className={`quiz-choice ${state}`}>
                          <input
                            type="radio"
                            name={`${categoryId}-${q.id}`}
                            checked={isPicked}
                            disabled={submitted}
                            onChange={() => setChosen((prev) => ({ ...prev, [q.id]: num }))}
                          />
                          <span className="quiz-choice__mark">{CHOICE_MARKS[ci]}</span>
                          <span className="quiz-choice__text">{choice}</span>
                        </label>
                      );
                    })}
                  </div>
                  {submitted && (
                    <p
                      className={`quiz-card__explain ${
                        pick === q.answer ? 'quiz-card__explain--ok' : 'quiz-card__explain--no'
                      }`}
                    >
                      {pick === q.answer ? '정답! ' : `오답 (정답 ${CHOICE_MARKS[q.answer - 1]}) `}
                      {q.explanation}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
          {submitted && showComments && commentPage}
        </>
      )}

      <div className="quiz-submit">
        {submitted ? (
          <div className="quiz-result">
            <p className="quiz-result__score">
              {combinedName} · 맞은 개수 <strong>{result.correctCount}</strong> / {result.total} · 총점{' '}
              <strong>{result.score}</strong>점 / 100점
            </p>
            <p className={`quiz-result__status quiz-result__status--${status}`}>
              {status === 'sending' && '결과를 구글 시트에 저장하는 중…'}
              {status === 'sent' && '답안과 코멘트가 구글 시트에 저장되었습니다.'}
              {status === 'unconfirmed' &&
                '답안을 보냈지만 저장되었는지 확인하지 못했습니다. 선생님께 시트에 기록됐는지 확인을 부탁하세요.'}
              {status === 'failed' &&
                `전송에 실패했습니다. ${sendError || '인터넷 연결을 확인하고 다시 보내 주세요.'}`}
              {status === 'no-endpoint' &&
                '구글 시트 주소가 설정되지 않아 점수만 표시했습니다. (선생님 설정 필요)'}
            </p>
            {(status === 'failed' || (status === 'no-endpoint' && Boolean(SHEET_ENDPOINT))) && (
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => void send(result)}>
                다시 보내기
              </button>
            )}
          </div>
        ) : stage === 'questions' ? (
          <>
            <button
              type="button"
              className="btn btn--primary"
              disabled={!canGoNext}
              onClick={() => goTo('comments')}
            >
              다음: 칭찬 코멘트 쓰기 →
            </button>
            <span className="quiz-submit__hint">
              {answeredCount < quiz.length
                ? `아직 ${quiz.length - answeredCount}문제를 고르지 않았습니다.`
                : '마지막 페이지에서 코멘트를 작성하거나 바로 제출할 수 있습니다.'}
            </span>
          </>
        ) : (
          <>
            <button type="button" className="btn btn--secondary" onClick={() => goTo('questions')}>
              ← 문제로 돌아가기
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={!canSubmit}
              onClick={handleSubmit}
            >
              답안과 코멘트 제출하기
            </button>
            {duplicate && (
              <span className="quiz-submit__dup">
                학번 {sid}(으)로 이미 제출한 기록이 있어 다시 제출할 수 없습니다. (이전 점수{' '}
                {duplicate.score}점)
              </span>
            )}
            <span className="quiz-submit__hint">
              {`${combinedName} 상태로 제출합니다. 제출하면 답을 바꿀 수 없습니다.`}
            </span>
          </>
        )}
      </div>
    </section>
  );
}
