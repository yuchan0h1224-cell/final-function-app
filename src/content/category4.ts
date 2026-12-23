import type { Concept, Example, QuizQuestion } from '../types/learning';

// 단원 4. SWAP과 전역·지역 변수 (강의2)

export const concepts: Concept[] = [
  {
    id: 'c4-swap',
    title: 'SWAP: temp로 두 값 맞바꾸기',
    source: '강의',
    summary:
      '두 변수의 값을 바꾸려면 한쪽 값을 temp에 잠깐 피신시켜야 한다. 실제로 바뀌는 것은 변수가 가리키는 주소다.',
    codeSnippet: 'temp = na\nna = nb\nnb = temp',
  },
  {
    id: 'c4-swap-func',
    title: '함수 안의 SWAP은 밖에 영향을 주지 않는다',
    source: '강의',
    summary:
      '함수 안에서 매개변수끼리 맞바꿔도 바뀌는 것은 함수 이름공간의 변수뿐이다. 전역의 na, nb는 그대로다.',
  },
  {
    id: 'c4-global-local',
    title: '전역 변수와 지역 변수',
    source: '강의',
    summary: '변수가 어느 이름공간에 만들어졌는지에 따라 쓸 수 있는 범위와 수명이 다르다.',
    bullets: [
      '전역 변수: 함수 밖에서 만든다. 프로그램 전체에서 쓸 수 있고 프로그램이 끝날 때 사라진다.',
      '지역 변수: 함수 안에서 만든다(매개변수 포함). 그 함수 안에서만 쓸 수 있고 함수가 끝나면 사라진다.',
    ],
  },
];

export const examples: Example[] = [
  {
    id: 'c4-temp-swap',
    title: 'temp로 맞바꾸기: 화살표가 옮겨 가는 장면',
    source: '강의',
    code: [
      'na = 10',
      'nb = 11',
      'temp = na',
      'na = nb',
      'nb = temp',
      'print("na값은", na, "nb값은", nb)',
    ].join('\n'),
    steps: [
      {
        line: 1,
        namespaces: { global: { na: 3000 } },
        memory: { '3000': 10 },
        output: '',
        note: 'na가 주소 3000(값 10)을 가리킵니다.',
      },
      {
        line: 2,
        namespaces: { global: { na: 3000, nb: 3008 } },
        memory: { '3000': 10, '3008': 11 },
        output: '',
        note: 'nb가 주소 3008(값 11)을 가리킵니다.',
      },
      {
        line: 3,
        namespaces: { global: { na: 3000, nb: 3008, temp: 3000 } },
        memory: { '3000': 10, '3008': 11 },
        output: '',
        note: '① temp = na: temp도 3000(10)을 가리킵니다. 10을 피신시켜 둔 것입니다.',
      },
      {
        line: 4,
        namespaces: { global: { na: 3008, nb: 3008, temp: 3000 } },
        memory: { '3000': 10, '3008': 11 },
        output: '',
        note: '② na = nb: na의 화살표가 3008(11)로 옮겨 갑니다. temp가 있어서 10은 잃어버리지 않았습니다.',
      },
      {
        line: 5,
        namespaces: { global: { na: 3008, nb: 3000, temp: 3000 } },
        memory: { '3000': 10, '3008': 11 },
        output: '',
        note: '③ nb = temp: nb의 화살표가 3000(10)으로 옮겨 갑니다. 맞바꾸기 완료!',
      },
      {
        line: 6,
        namespaces: { global: { na: 3008, nb: 3000, temp: 3000 } },
        memory: { '3000': 10, '3008': 11 },
        output: 'na값은 11 nb값은 10',
        note: '바뀐 값이 출력됩니다.',
      },
    ],
  },
  {
    id: 'c4-swap-in-func',
    title: '함수 안에서 SWAP하면? (강의 SWAP 함수 예제 1)',
    source: '강의',
    code: [
      'def funca(pa, pb):',
      '    temp = pa',
      '    pa = pb',
      '    pb = temp',
      '',
      'na = 10',
      'nb = 11',
      'print("na 값은", na, "nb 값은", nb)',
      'funca(na, nb)',
      'print("na 값은", na, "nb 값은", nb)',
    ].join('\n'),
    steps: [
      {
        line: 8,
        namespaces: { global: { funca: 'F1', na: 3000, nb: 3008 } },
        memory: { '3000': 10, '3008': 11, F1: '<function funca>' },
        output: 'na 값은 10 nb 값은 11',
        note: 'funca를 기록하고, 전역에 na(10), nb(11)를 만든 뒤 한 번 출력합니다.',
      },
      {
        line: 9,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3000, pb: 3008 },
        },
        memory: { '3000': 10, '3008': 11, F1: '<function funca>' },
        output: 'na 값은 10 nb 값은 11',
        note: '호출하면 funca 공간에 pa=na(3000), pb=nb(3008)가 생깁니다.',
      },
      {
        line: 2,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3000, pb: 3008, temp: 3000 },
        },
        memory: { '3000': 10, '3008': 11, F1: '<function funca>' },
        output: 'na 값은 10 nb 값은 11',
        note: 'temp = pa',
      },
      {
        line: 3,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3008, pb: 3008, temp: 3000 },
        },
        memory: { '3000': 10, '3008': 11, F1: '<function funca>' },
        output: 'na 값은 10 nb 값은 11',
        note: 'pa = pb: funca 안의 pa만 3008로 옮겨 갑니다. 전역 na는 그대로입니다.',
      },
      {
        line: 4,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3008, pb: 3000, temp: 3000 },
        },
        memory: { '3000': 10, '3008': 11, F1: '<function funca>' },
        output: 'na 값은 10 nb 값은 11',
        note: 'pb = temp: 함수 안에서는 pa=11, pb=10으로 바뀌었지만, 전역 na, nb의 화살표는 움직이지 않았습니다.',
      },
      {
        line: 9,
        namespaces: {
          global: { funca: 'F1', na: 3000, nb: 3008 },
          funca: { pa: 3008, pb: 3000, temp: 3000 },
        },
        memory: { '3000': 10, '3008': 11, F1: '<function funca>' },
        output: 'na 값은 10 nb 값은 11',
        destroyed: 'funca',
        note: '함수가 끝나면 바꾼 결과(pa, pb, temp)는 funca 공간과 함께 사라집니다.',
      },
      {
        line: 10,
        namespaces: { global: { funca: 'F1', na: 3000, nb: 3008 } },
        memory: { '3000': 10, '3008': 11, F1: '<function funca>' },
        output: 'na 값은 10 nb 값은 11\nna 값은 10 nb 값은 11',
        note: '그래서 호출 뒤에도 na는 10, nb는 11 그대로 출력됩니다.',
      },
    ],
  },
];

export const quiz: QuizQuestion[] = [
  {
    id: 'q4-1',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'na = 10\nnb = 11\ntemp = na\nna = nb\nnb = temp\nprint("na값은", na, "nb값은", nb)',
    choices: ['na값은 11 nb값은 10', 'na값은 10 nb값은 11', 'na값은 11 nb값은 11', 'na값은 10 nb값은 10'],
    answer: 1,
    explanation: 'temp에 10을 피신시켰다가 nb에 넣으므로 두 값이 맞바뀝니다.',
    checkOutput: true,
  },
  {
    id: 'q4-2',
    question: 'temp 없이 바꾸려고 하면? 아래 코드의 출력은?',
    code: 'na = 10\nnb = 11\nna = nb\nnb = na\nprint("na값은", na, "nb값은", nb)',
    choices: ['na값은 11 nb값은 10', 'na값은 10 nb값은 11', 'na값은 11 nb값은 11', 'na값은 10 nb값은 10'],
    answer: 3,
    explanation: 'na = nb에서 10을 잃어버려서 둘 다 11이 됩니다. 그래서 temp가 필요합니다.',
    checkOutput: true,
  },
  {
    id: 'q4-3',
    question: '함수 안에서 SWAP한 뒤, 아래 코드의 출력은?',
    code: 'def funca(pa, pb):\n    temp = pa\n    pa = pb\n    pb = temp\n\nna = 10\nnb = 11\nfunca(na, nb)\nprint(na, nb)',
    choices: ['11 10', '10 11', '10 10', '11 11'],
    answer: 2,
    explanation: '함수 안의 pa, pb만 바뀌고 전역의 na, nb는 그대로입니다.',
    checkOutput: true,
  },
  {
    id: 'q4-4',
    question: '지역 변수에 대한 설명으로 맞는 것은?',
    choices: [
      '프로그램 어디서나 쓸 수 있다',
      '함수 안에서 만들어지고 함수가 끝나면 사라진다',
      '함수 밖에서만 만들 수 있다',
      '프로그램이 끝나도 남아 있다',
    ],
    answer: 2,
    explanation: '지역 변수는 만들어진 함수 안에서만 살아 있습니다.',
  },
  {
    id: 'q4-5',
    question: '아래 코드에서 (가) na는 어떤 변수일까?',
    code: 'na = 10          # (가)\n\ndef funca():\n    nb = 20      # (나)',
    choices: ['전역 변수', '지역 변수', '매개변수', '반환값'],
    answer: 1,
    explanation: '함수 밖에서 만든 na는 전역 변수, 함수 안의 nb는 지역 변수입니다.',
  },
];
