import type { Concept, Example, QuizQuestion } from '../types/learning';

// 단원 1. 함수 정의와 호출 (강의1 1부, 슬라이드 5~11)

export const concepts: Concept[] = [
  {
    id: 'c1-def-form',
    title: '함수 정의 형식',
    source: '강의',
    summary: '함수는 def로 만들고, 이름을 불러(호출해)야 실행된다.',
    bullets: [
      'def로 시작한다.',
      '괄호 안에 매개변수를 쓴다. 매개변수가 없어도 괄호는 꼭 쓴다.',
      '콜론(:)으로 끝낸다.',
      '들여쓰기한 부분이 함수의 몸통(BLOCK)이다.',
      '결과는 return으로 돌려준다. 돌려줄 값이 없으면 쓰지 않아도 된다.',
    ],
    codeSnippet: 'def 함수이름(매개변수):\n    명령어\n    return 반환값',
  },
  {
    id: 'c1-param-arg',
    title: '매개변수와 인수',
    source: '강의',
    summary:
      '호출할 때 넘기는 값이 인수(argument), 정의에서 받는 변수가 매개변수(parameter)다.',
    bullets: [
      '둘은 "매개변수 = 인수" 대입 관계다.',
      '그래서 1대1로 짝지어지고, 개수가 같아야 한다.',
      '여러 개일 때는 쉼표(,)로 구분한다.',
    ],
    codeSnippet: 'def funca(na, nb):   # 매개변수\n    ...\n\nfunca(10, 11)        # 인수 → na=10, nb=11',
  },
  {
    id: 'c1-none',
    title: 'return이 없으면?',
    source: '보충',
    summary: 'return을 쓰지 않은 함수는 호출한 곳에 None(값 없음)을 돌려준다.',
  },
];

export const examples: Example[] = [
  {
    id: 'c1-funca-call',
    title: '함수를 정의하고 호출하기: funca(10, 11)',
    source: '강의',
    code: [
      'def funca(na, nb):',
      '    nc = na + nb',
      '    print(na, "+", nb, "=", nc)',
      '',
      'funca(10, 11)',
    ].join('\n'),
    steps: [
      {
        line: 1,
        namespaces: { global: { funca: 'F1' } },
        memory: { F1: '<function funca>' },
        output: '',
        note: 'def 줄을 만나면 "funca라는 함수가 있다"는 것만 기록하고, 함수 몸통은 아직 실행하지 않고 건너뜁니다.',
      },
      {
        line: 5,
        namespaces: {
          global: { funca: 'F1' },
          funca: { na: 3000, nb: 3008 },
        },
        memory: { '3000': 10, '3008': 11, F1: '<function funca>' },
        output: '',
        note: 'funca(10, 11)로 호출하면 funca 전용 이름공간이 생기고, 매개변수 = 인수 관계로 na=10, nb=11이 대입됩니다.',
      },
      {
        line: 2,
        namespaces: {
          global: { funca: 'F1' },
          funca: { na: 3000, nb: 3008, nc: 3048 },
        },
        memory: { '3000': 10, '3008': 11, '3048': 21, F1: '<function funca>' },
        output: '',
        note: '함수 몸통으로 들어와 nc = na + nb를 계산합니다. 21이 새 칸(3048)에 저장되고 nc가 그 칸을 가리킵니다.',
      },
      {
        line: 3,
        namespaces: {
          global: { funca: 'F1' },
          funca: { na: 3000, nb: 3008, nc: 3048 },
        },
        memory: { '3000': 10, '3008': 11, '3048': 21, F1: '<function funca>' },
        output: '10 + 11 = 21',
        note: 'print로 결과를 화면에 출력합니다.',
      },
      {
        line: 5,
        namespaces: {
          global: { funca: 'F1' },
          funca: { na: 3000, nb: 3008, nc: 3048 },
        },
        memory: { '3000': 10, '3008': 11, '3048': 21, F1: '<function funca>' },
        output: '10 + 11 = 21',
        destroyed: 'funca',
        note: '함수가 끝나면 funca 이름공간은 통째로 사라지고(소멸), 호출한 줄로 돌아와 프로그램이 끝납니다.',
      },
    ],
  },
];

export const quiz: QuizQuestion[] = [
  {
    id: 'q1-1',
    question: '파이썬에서 함수를 정의(만들)할 때 맨 앞에 쓰는 키워드는?',
    choices: ['func', 'def', 'function', 'define'],
    answer: 2,
    explanation: '함수 정의는 항상 def로 시작합니다.',
  },
  {
    id: 'q1-2',
    question: '아래 함수 정의 첫 줄에서 빠진 기호는?',
    code: 'def funca(na, nb)\n    nc = na + nb',
    choices: ['콜론(:)', '세미콜론(;)', '마침표(.)', '쉼표(,)'],
    answer: 1,
    explanation: '함수 정의 줄은 콜론(:)으로 끝나야 합니다.',
  },
  {
    id: 'q1-3',
    question: '아래 코드에서 "철수"는 무엇이라고 부를까?',
    code: 'def greet(name):\n    print("안녕", name)\n\ngreet("철수")',
    choices: ['매개변수', '인수', '반환값', '함수 이름'],
    answer: 2,
    explanation: '호출할 때 넘기는 값은 인수, 정의에서 받는 name은 매개변수입니다.',
  },
  {
    id: 'q1-4',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def funca(na, nb):\n    nc = na + nb\n    print(na, "+", nb, "=", nc)\n\nfunca(2, 3)',
    choices: ['2 + 3 = 5', '5', 'na + nb = nc', '아무것도 출력되지 않는다'],
    answer: 1,
    explanation: 'na=2, nb=3이 대입되고 print가 "2 + 3 = 5"를 출력합니다.',
    checkOutput: true,
  },
  {
    id: 'q1-5',
    question: 'def fadd(pa, pb): 로 정의한 함수를 올바르게 호출한 것은?',
    choices: ['fadd(1)', 'fadd(1, 2)', 'fadd(1, 2, 3)', 'fadd'],
    answer: 2,
    explanation: '매개변수가 2개이므로 인수도 2개를 넘겨야 합니다(1대1 관계).',
  },
];
