'use client';

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MemoryValue, Step } from '../types/learning';

interface MemoryDiagramProps {
  step: Step;
}

interface ArrowLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  destroyed: boolean;
}

function formatMemoryValue(value: MemoryValue): string {
  if (typeof value === 'string') {
    // '<function funca>' 처럼 꺾쇠로 감싼 값은 함수 객체 표시이므로 따옴표 없이 보여 준다
    if (value.startsWith('<') && value.endsWith('>')) return value;
    // '[80, 90, 70]', "{'name': '철수'}" 처럼 리스트·딕셔너리 표시는 그대로 보여 준다
    if (/^\[.*\]$|^\{.*\}$/s.test(value)) return value;
    return `'${value}'`;
  }
  if (value === null) {
    return 'None';
  }
  if (typeof value === 'boolean') {
    return value ? 'True' : 'False';
  }
  return String(value);
}

export function MemoryDiagram({ step }: MemoryDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const varRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const memRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [arrows, setArrows] = useState<ArrowLine[]>([]);

  // step이 바뀔 때만 새로 만든다. (매 렌더링마다 새 Set을 만들면
  // 화살표 계산 → setState → 다시 렌더링이 끝없이 반복된다)
  const destroyedSet = useMemo(
    () =>
      new Set(
        Array.isArray(step.destroyed)
          ? step.destroyed
          : step.destroyed
            ? [step.destroyed]
            : []
      ),
    [step]
  );

  // 소멸 표시할 이름공간이 step.namespaces에 없더라도 빈 상자로 표시해 애니메이션을 보여줌
  const namespaceEntries = Object.entries(step.namespaces);
  for (const dName of destroyedSet) {
    if (!(dName in step.namespaces)) {
      namespaceEntries.push([dName, {}]);
    }
  }

  const memoryEntries = Object.entries(step.memory);

  const computeArrows = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const nextArrows: ArrowLine[] = [];

    for (const [nsName, vars] of Object.entries(step.namespaces)) {
      const isDestroyed = destroyedSet.has(nsName);
      for (const [varName, addr] of Object.entries(vars)) {
        const varEl = varRefs.current[`${nsName}:${varName}`];
        const memEl = memRefs.current[String(addr)];
        if (!varEl || !memEl) continue;

        const varRect = varEl.getBoundingClientRect();
        const memRect = memEl.getBoundingClientRect();

        nextArrows.push({
          id: `${nsName}:${varName}->${addr}`,
          x1: varRect.right - containerRect.left,
          y1: varRect.top + varRect.height / 2 - containerRect.top,
          x2: memRect.left - containerRect.left - 4,
          y2: memRect.top + memRect.height / 2 - containerRect.top,
          destroyed: isDestroyed,
        });
      }
    }

    setArrows(nextArrows);
  }, [step, destroyedSet]);

  useLayoutEffect(() => {
    computeArrows();
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => computeArrows());
    observer.observe(container);
    window.addEventListener('resize', computeArrows);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', computeArrows);
    };
  }, [computeArrows]);

  return (
    <section className="panel memory-panel" aria-label="메모리 그림 패널">
      <header className="panel__header">
        <h3 className="panel__title">메모리 · 이름공간</h3>
      </header>

      <div className="panel__body memory-diagram" ref={containerRef}>
        <svg className="memory-diagram__svg" aria-hidden="true">
          <defs>
            <marker
              id="mem-arrowhead"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" fill="#2563eb" />
            </marker>
            <marker
              id="mem-arrowhead-faded"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" fill="#94a3b8" />
            </marker>
          </defs>
          {arrows.map((arrow) => {
            const dx = Math.max(24, (arrow.x2 - arrow.x1) * 0.45);
            const path = `M ${arrow.x1} ${arrow.y1} C ${arrow.x1 + dx} ${arrow.y1}, ${arrow.x2 - dx} ${arrow.y2}, ${arrow.x2} ${arrow.y2}`;
            return (
              <path
                key={arrow.id}
                className="mem-arrow"
                d={path}
                fill="none"
                stroke={arrow.destroyed ? '#94a3b8' : '#2563eb'}
                strokeWidth="2"
                strokeDasharray={arrow.destroyed ? '4 4' : undefined}
                markerEnd={
                  arrow.destroyed
                    ? 'url(#mem-arrowhead-faded)'
                    : 'url(#mem-arrowhead)'
                }
              />
            );
          })}
        </svg>

        <div className="memory-diagram__columns">
          <div className="memory-diagram__namespaces">
            {namespaceEntries.length === 0 ? (
              <div className="memory-empty">이름공간이 비어 있습니다.</div>
            ) : (
              namespaceEntries.map(([nsName, vars]) => {
                const isDestroyed = destroyedSet.has(nsName);
                const varEntries = Object.entries(vars);
                return (
                  <div
                    key={nsName}
                    className={`ns-box ${isDestroyed ? 'ns-box--destroyed' : ''}`}
                  >
                    <div className="ns-box__header">
                      <span className="ns-box__title">namespace: {nsName}</span>
                      {isDestroyed && (
                        <span className="ns-box__destroyed-badge">소멸</span>
                      )}
                    </div>
                    <div className="ns-box__vars">
                      {varEntries.length === 0 ? (
                        <span className="ns-box__empty">(변수 없음)</span>
                      ) : (
                        varEntries.map(([varName, addr]) => (
                          <div
                            key={`${varName}-${addr}`}
                            ref={(el) => {
                              varRefs.current[`${nsName}:${varName}`] = el;
                            }}
                            className="var-oval"
                          >
                            <span className="var-oval__name">{varName}</span>
                            <span className="var-oval__sep">/</span>
                            <span className="var-oval__addr">{addr}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="memory-diagram__cells">
            <div className="memory-cells__label">메모리 공간</div>
            {memoryEntries.length === 0 ? (
              <div className="memory-empty">할당된 메모리가 없습니다.</div>
            ) : (
              memoryEntries.map(([addr, val]) => (
                <div
                  key={`${addr}-${String(val)}`}
                  ref={(el) => {
                    memRefs.current[addr] = el;
                  }}
                  className={`mem-cell ${String(val).startsWith('<') ? 'mem-cell--func' : ''}`}
                >
                  <span className="mem-cell__addr">{addr}</span>
                  <span className="mem-cell__val">{formatMemoryValue(val)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <p className="memory-diagram__disclaimer">
          주소는 수업용 예시 값이며 실제 id() 값과는 다르다
        </p>
      </div>
    </section>
  );
}
