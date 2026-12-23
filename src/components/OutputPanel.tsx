interface OutputPanelProps {
  output: string;
  isError?: boolean;
  hidden?: boolean;
}

export function OutputPanel({
  output,
  isError = false,
  hidden = false,
}: OutputPanelProps) {
  const hasTraceback =
    isError || output.trimStart().startsWith('Traceback (most recent call last):');

  if (hidden) {
    return (
      <div className="output-locked">
        출력 예측을 완료하거나 &ldquo;바로 보기&rdquo;를 누르면 실행 결과가 표시됩니다.
      </div>
    );
  }

  return (
    <div
      className={`output-console ${hasTraceback ? 'output-console--error' : ''}`}
      role="region"
      aria-label="실행 출력"
    >
      {output.length === 0 ? (
        <span className="output-console__empty">(아직 출력이 없습니다)</span>
      ) : (
        <pre className="output-console__text">{output}</pre>
      )}
    </div>
  );
}
