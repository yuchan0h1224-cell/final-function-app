import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { JetBrains_Mono, Noto_Sans_KR } from 'next/font/google';
import { AppShell } from '../components/AppShell';
import './globals.css';

const notoSansKr = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '파이썬 함수 학습',
  description: '파이썬 함수 단원을 애니메이션으로 보고 객관식 퀴즈와 문제 은행으로 확인하는 학습 앱',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} ${jetbrainsMono.variable}`}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
