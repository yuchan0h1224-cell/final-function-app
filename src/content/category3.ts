import type { Concept, Example, QuizQuestion } from '../types/learning';

// 단원 3. 메모리·이름공간과 return (강의1 1부, 슬라이드 14~18)

export const concepts: Concept[] = [
  {
    id: 'c3-namespace',
    title: '이름공간과 메모리 주소',
    source: '강의',
    summary:
      '값(10, 11)은 메모리의 주소(3000, 3008)에 저장되고, 이름공간의 변수는 그 주소를 가리킨다.',
  },
  {
    id: 'c3-destroy',
    title: '함수 이름공간은 끝나면 소멸',
    source: '강의',
    summary:
      '함수를 호출하면 "namespace: 함수이름" 공간이 생기고, 함수가 끝나면 통째로 사라진다. 그래서 함수 안에서 만든 변수를 밖에서 쓰면 NameError가 난다.',
  },
  {
    id: 'c3-return',
    title: 'return은 "유언"',
    source: '강의',
    summary:
      '사라지기 전에 결과를 return으로 남긴다. 돌려준 값은 호출문 자리로 올라와 대입 연산자 오른쪽 값이 된다.',
    codeSnippet: 'nd = funca(na, nb)   # → nd = 21',
  },
  {
    id: 'c3-same-name',
    title: '이름이 같아도 다른 변수 (동명이인)',
    source: '강의',
    summary:
      '함수 안(지역)과 밖(전역)에서 같은 이름을 써도 서로 다른 이름공간에 있으므로 다른 변수다.',
  },
];

const FN = { F1: '<function funca>' };

export const examples: Example[] = [
  {
    id: 'c3-no-return',
    title: 'return이 없으면? nc가 사라지는 장면',
    source: '강의',
    code: [
      'def funca(pa, pb):',
      '    nc = pa + pb',
      '',
      'na = 10',
      'nb = 11',
      'funca(na, nb)',
      'print(na, "+", nb, "=", nc)',
    ].join('\n'),
    steps: [
      {
        line: 1,
        namespaces: { global: { funca: 'F1' } },
        memory: { ...FN },
        output: '',
        note: 'funca를 기록만 하고 몸통은 건너뜁니다.',
      },
      {
        line: 5,
        namespaces: { global: { funca: 'F1', na: 3000, nb: 3008 } },
        memory: { '3000': 10, '3008': 11, ...FN },
        output: '',
        note: '전역(global)에 na → 3000(10), nb → 3008(11)이 만들어집니다.',
      },
      {
        line: 6,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3000, pb: 3008 },
        },
        memory: { '3000': 10, '3008': 11, ...FN },
        output: '',
        note: '호출하면 funca 이름공간이 생기고 pa=na, pb=nb로 같은 주소를 가리킵니다.',
      },
      {
        line: 2,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3000, pb: 3008, nc: 3048 },
        },
        memory: { '3000': 10, '3008': 11, '3048': 21, ...FN },
        output: '',
        note: 'nc = 21은 funca 이름공간 안에 만들어집니다.',
      },
      {
        line: 6,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3000, pb: 3008, nc: 3048 },
        },
        memory: { '3000': 10, '3008': 11, '3048': 21, ...FN },
        output: '',
        destroyed: 'funca',
        note: '함수가 끝나면서 funca 이름공간이 nc와 함께 소멸합니다. return이 없어 21을 받아 둔 곳도 없습니다.',
      },
      {
        line: 7,
        namespaces: { global: { funca: 'F1', na: 3000, nb: 3008 } },
        memory: { '3000': 10, '3008': 11, ...FN },
        output:
          "Traceback (most recent call last):\n  File \"main.py\", line 7, in <module>\nNameError: name 'nc' is not defined",
        isError: true,
        note: '전역에는 nc가 없으므로 NameError가 납니다.',
      },
    ],
  },
  {
    id: 'c3-return-fix',
    title: 'return으로 결과 돌려받기: nd = funca(na, nb)',
    source: '강의',
    code: [
      'def funca(pa, pb):',
      '    nc = pa + pb',
      '    return nc',
      '',
      'na = 10',
      'nb = 11',
      'nd = funca(na, nb)',
      'print(na, "+", nb, "=", nd)',
    ].join('\n'),
    steps: [
      {
        line: 6,
        namespaces: { global: { funca: 'F1', na: 3000, nb: 3008 } },
        memory: { '3000': 10, '3008': 11, ...FN },
        output: '',
        note: 'funca를 기록하고, 전역에 na(10), nb(11)를 만듭니다.',
      },
      {
        line: 7,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3000, pb: 3008 },
        },
        memory: { '3000': 10, '3008': 11, ...FN },
        output: '',
        note: 'funca를 호출해 funca 이름공간에 pa, pb가 생깁니다.',
      },
      {
        line: 2,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3000, pb: 3008, nc: 3048 },
        },
        memory: { '3000': 10, '3008': 11, '3048': 21, ...FN },
        output: '',
        note: 'nc = 21을 계산합니다.',
      },
      {
        line: 3,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3000, pb: 3008, nc: 3048 },
        },
        memory: { '3000': 10, '3008': 11, '3048': 21, ...FN },
        output: '',
        note: 'return nc: 사라지기 전에 21을 "유언"으로 남깁니다.',
      },
      {
        line: 7,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008, nd: 3048 },
          funca: { pa: 3000, pb: 3008, nc: 3048 },
        },
        memory: { '3000': 10, '3008': 11, '3048': 21, ...FN },
        output: '',
        destroyed: 'funca',
        note: 'nd = funca(na, nb)가 nd = 21이 됩니다. funca 공간은 소멸해도 전역 nd가 21을 가리킵니다.',
      },
      {
        line: 8,
        namespaces: { global: { funca: 'F1', na: 3000, nb: 3008, nd: 3048 } },
        memory: { '3000': 10, '3008': 11, '3048': 21, ...FN },
        output: '10 + 11 = 21',
        note: '이번에는 오류 없이 결과가 출력됩니다.',
      },
    ],
  },
];

export const quiz: QuizQuestion[] = [
  {
    id: 'q3-1',
    question: '함수 실행이 끝나면, 함수 안에서 만든 변수는 어떻게 될까?',
    choices: ['전역 변수가 된다', '함수 이름공간과 함께 사라진다', '다음 호출까지 남아 있다', '값이 0으로 바뀐다'],
    answer: 2,
    explanation: '함수 이름공간은 함수가 끝나면 소멸하므로 그 안의 변수도 사라집니다.',
  },
  {
    id: 'q3-2',
    question: '아래 코드를 실행하면 어떻게 될까?',
    code: 'def funca(pa, pb):\n    nc = pa + pb\n\nfunca(1, 2)\nprint(nc)',
    choices: ['3이 출력된다', 'NameError 오류가 난다', 'nc가 출력된다', '0이 출력된다'],
    answer: 2,
    explanation: 'nc는 funca 안에서만 있다가 사라졌으므로 밖에서 쓰면 NameError가 납니다.',
    checkOutput: true,
  },
  {
    id: 'q3-3',
    question: '함수의 결과를 호출한 곳으로 돌려주는 명령어는?',
    choices: ['print', 'def', 'return', 'input'],
    answer: 3,
    explanation: 'return 값은 호출문 자리로 돌아갑니다. print는 화면에 보여 줄 뿐입니다.',
  },
  {
    id: 'q3-4',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def fadd(a, b):\n    nc = a + b\n    return nc\n\nnc = fadd(10, 20)\nprint(nc)',
    choices: ['10', '20', '30', '1020'],
    answer: 3,
    explanation: 'fadd가 30을 돌려주고, 그 값이 전역 nc에 대입됩니다.',
    checkOutput: true,
  },
  {
    id: 'q3-5',
    question: '아래 코드에서 fadd 안의 nc와 함수 밖의 nc는 어떤 관계일까?',
    code: 'def fadd(a, b):\n    nc = a + b\n    return nc\n\nnc = fadd(10, 20)\nprint(nc)',
    choices: ['완전히 같은 변수다', '이름만 같고 서로 다른 변수다', '밖의 nc만 존재한다', '이름이 같아서 오류가 난다'],
    answer: 2,
    explanation: '서로 다른 이름공간(fadd / global)에 있는 "동명이인"입니다.',
  },
];
