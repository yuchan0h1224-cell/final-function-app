export type SourceKind = '강의' | '보충';

export type MemoryValue = string | number | boolean | null;

export interface Step {
  /** 강조할 코드 줄 번호 (1부터 시작, 0이면 강조 없음) */
  line: number;
  /** 이름공간별 변수 -> 메모리 주소 매핑 */
  namespaces: Record<string, Record<string, string | number>>;
  /** 메모리 주소 -> 저장된 값 매핑 */
  memory: Record<string, MemoryValue>;
  /** 현재 단계까지의 누적 출력 문자열 */
  output: string;
  /** 오류가 발생한 경우 true (빨간색 Traceback 형태로 표시) */
  isError?: boolean;
  /** 현재 단계에 대한 설명 문장 */
  note: string;
  /** 이 단계에서 소멸되는 이름공간 이름 (또는 목록) */
  destroyed?: string | string[];
}

export interface Example {
  id: string;
  title: string;
  source: SourceKind;
  code: string;
  /** input()이 포함된 예제에서 검증 스크립트가 사용할 예시 입력값 */
  inputs?: string[];
  steps: Step[];
}

export interface Concept {
  id: string;
  title: string;
  source: SourceKind;
  summary: string;
  bullets?: string[];
  codeSnippet?: string;
}

/** 객관식 확인 문제 (보기 4개, 눈으로 풀 수 있는 수준) */
export interface QuizQuestion {
  id: string;
  /** 문제 문장 */
  question: string;
  /** 문제와 함께 보여 줄 코드 (선택) */
  code?: string;
  /** 보기 4개. 줄바꿈(\n)은 화면에서 그대로 줄바꿈으로 보인다. */
  choices: [string, string, string, string];
  /** 정답 보기 번호 (1~4, 학생에게 보이는 번호와 같음) */
  answer: 1 | 2 | 3 | 4;
  /** 제출 후 보여 줄 짧은 해설 */
  explanation: string;
  /**
   * true면 `npm run verify`가 code를 실제 파이썬으로 실행해
   * 출력(또는 오류 이름)이 정답 보기와 같은지 확인한다.
   */
  checkOutput?: boolean;
}

export interface CategoryMeta {
  id: string;
  number: number;
  title: string;
}

export interface CategoryData extends CategoryMeta {
  concepts: Concept[];
  examples: Example[];
  quiz: QuizQuestion[];
}
