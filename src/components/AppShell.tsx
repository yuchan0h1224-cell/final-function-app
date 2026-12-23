'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';

/**
 * 루트(`/`)에서는 사이드바 없는 전체 화면 표지 레이아웃을 사용하고,
 * 학습·문제 경로에서는 사이드바와 본문 영역을 함께 표시한다.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isCoverPage = pathname === '/' || pathname === '';

  if (isCoverPage) {
    return <main className="cover-shell">{children}</main>;
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">{children}</main>
    </div>
  );
}
