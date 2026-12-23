'use client';

import { useSyncExternalStore } from 'react';

// 학생 이름·학번·학과: 이 브라우저 탭을 닫으면 지워지도록 sessionStorage에만 보관한다.
// 여러 화면(표지, 사이드바, 문제 화면)이 같은 값을 쓰도록 작은 저장소로 만든다.
const NAME_KEY = 'fx-student-name';
const ID_KEY = 'fx-student-id';
const DEPT_KEY = 'fx-student-dept';
const listeners = new Set<() => void>();
const memoryCache: Record<string, string> = {};

function read(key: string): string {
  try {
    const stored = sessionStorage.getItem(key);
    if (stored !== null) {
      memoryCache[key] = stored;
      return stored;
    }
  } catch {
    // 저장소를 쓸 수 없는 환경이면 메모리 캐시 사용
  }
  return memoryCache[key] ?? '';
}

function write(key: string, value: string) {
  memoryCache[key] = value;
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // 저장소를 쓸 수 없는 환경이면 무시
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setStudentName(name: string) {
  write(NAME_KEY, name);
}

/** 학번은 숫자만 남긴다 */
export function setStudentId(id: string) {
  write(ID_KEY, id.replace(/[^0-9]/g, '').slice(0, 12));
}

/** 학과 (최대 30자) */
export function setStudentDept(dept: string) {
  write(DEPT_KEY, dept.slice(0, 30));
}

/** 학번 형식 검사: 숫자 4~12자리 */
export function isValidStudentId(id: string): boolean {
  return /^[0-9]{4,12}$/.test(id.trim());
}

export function useStudentName(): string {
  // 서버에서 미리 만드는 HTML에는 이름이 없으므로 '' 로 그린다
  return useSyncExternalStore(subscribe, () => read(NAME_KEY), () => '');
}

export function useStudentId(): string {
  return useSyncExternalStore(subscribe, () => read(ID_KEY), () => '');
}

export function useStudentDept(): string {
  return useSyncExternalStore(subscribe, () => read(DEPT_KEY), () => '');
}

const noop = () => () => {};

/** 브라우저에서 화면이 준비된 뒤에만 true (localStorage를 읽는 화면에 사용) */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
