import type { SourceKind } from '../types/learning';

interface SourceBadgeProps {
  source: SourceKind;
}

export function SourceBadge({ source }: SourceBadgeProps) {
  const isSupplement = source === '보충';
  return (
    <span
      className={`source-badge ${isSupplement ? 'source-badge--supplement' : 'source-badge--lecture'}`}
      title={
        isSupplement
          ? '강의 화면에서 확인되지 않은 보충 내용입니다.'
          : '강의 슬라이드·수업에서 다룬 내용입니다.'
      }
    >
      {source}
    </span>
  );
}
