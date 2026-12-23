'use client';

import {
  isValidStudentId,
  setStudentDept,
  setStudentId,
  setStudentName,
  useStudentDept,
  useStudentId,
  useStudentName,
} from '../lib/studentName';

interface StudentFieldsProps {
  /** 'sidebar' | 'cover' 에 따라 CSS 클래스 접두사를 바꾼다 */
  variant: 'sidebar' | 'cover';
}

/** 학생 이름 + 학번 + 학과 입력칸 (표지와 사이드바에서 같이 쓴다) */
export function StudentFields({ variant }: StudentFieldsProps) {
  const name = useStudentName();
  const id = useStudentId();
  const dept = useStudentDept();
  const idInvalid = id.length > 0 && !isValidStudentId(id);

  if (variant === 'cover') {
    return (
      <div className="cover__fields">
        <label className="cover__name-field">
          <span className="cover__name-label">학생 이름</span>
          <input
            className="cover__name-input"
            type="text"
            value={name}
            maxLength={30}
            placeholder="이름을 입력하세요"
            onChange={(e) => setStudentName(e.target.value)}
          />
        </label>
        <label className="cover__name-field">
          <span className="cover__name-label">학번</span>
          <input
            className="cover__name-input"
            type="text"
            inputMode="numeric"
            value={id}
            maxLength={12}
            placeholder="숫자만 입력"
            onChange={(e) => setStudentId(e.target.value)}
          />
          {idInvalid && <span className="cover__name-error">학번은 숫자 4~12자리입니다.</span>}
        </label>
        <label className="cover__name-field">
          <span className="cover__name-label">학과</span>
          <input
            className="cover__name-input"
            type="text"
            value={dept}
            maxLength={30}
            placeholder="예: 컴퓨터공학과"
            onChange={(e) => setStudentDept(e.target.value)}
          />
        </label>
      </div>
    );
  }

  return (
    <div className="student-name">
      <label className="student-name__row">
        <span className="student-name__label">학생 이름</span>
        <input
          className="student-name__input"
          type="text"
          value={name}
          maxLength={30}
          placeholder="이름을 입력하세요"
          onChange={(e) => setStudentName(e.target.value)}
        />
      </label>
      <label className="student-name__row">
        <span className="student-name__label">학번</span>
        <input
          className="student-name__input"
          type="text"
          inputMode="numeric"
          value={id}
          maxLength={12}
          placeholder="숫자만 입력"
          onChange={(e) => setStudentId(e.target.value)}
        />
      </label>
      <label className="student-name__row">
        <span className="student-name__label">학과</span>
        <input
          className="student-name__input"
          type="text"
          value={dept}
          maxLength={30}
          placeholder="예: 컴퓨터공학과"
          onChange={(e) => setStudentDept(e.target.value)}
        />
      </label>
      <span className={idInvalid ? 'student-name__error' : 'student-name__hint'}>
        {idInvalid
          ? '학번은 숫자 4~12자리입니다.'
          : '문제를 제출하면 이 이름·학번·학과로 점수가 기록됩니다.'}
      </span>
    </div>
  );
}
