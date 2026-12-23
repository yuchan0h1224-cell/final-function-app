import type { Concept, Example, QuizQuestion } from '../types/learning';

// 단원 2. 호출 순서와 제어 흐름 (강의1 2부, 슬라이드 21~26)

export const concepts: Concept[] = [
  {
    id: 'c2-top-down',
    title: '정의가 먼저, 호출은 나중에',
    source: '강의',
    summary:
      '파이썬은 위에서 아래로 읽는다. 함수를 정의하기 전에 호출하면 NameError가 난다.',
    codeSnippet:
      "myabs(10)        # NameError: name 'myabs' is not defined\n\ndef myabs(arg):\n    ...",
  },
  {
    id: 'c2-control',
    title: '실행 순서 (제어 1~4)',
    source: '강의',
    summary: '함수를 호출하면 제어가 함수로 넘어갔다가, 끝나면 호출한 자리로 돌아온다.',
    bullets: [
      '제어 1: def를 보고 함수가 있다는 것만 기록, 몸통은 건너뛴다.',
      '제어 2: 호출문을 만나면 함수 몸통으로 넘어간다.',
      '제어 3: 몸통을 실행하고 값을 return한다.',
      '제어 4: 돌려받은 값이 호출한 자리로 올라와 변수에 대입된다.',
    ],
  },
  {
    id: 'c2-nested',
    title: '함수가 함수를 부를 때',
    source: '강의',
    summary:
      '안쪽 함수가 끝나면 제어는 자신을 부른 줄의 다음 줄로 돌아간다. 그래서 가장 안쪽 함수의 출력이 먼저 나온다.',
  },
];

const F3 = {
  F1: '<function funca>',
  F2: '<function funcb>',
  F3: '<function funcc>',
};
const G3 = { funca: 'F1', funcb: 'F2', funcc: 'F3' };

export const examples: Example[] = [
  {
    id: 'c2-fabs',
    title: '제어 1~4 따라가기: na = fabs(-10)',
    source: '강의',
    code: [
      'def fabs(arg):',
      '    if arg < 0:',
      '        result = arg * -1',
      '    else:',
      '        result = arg',
      '    return result',
      '',
      'na = fabs(-10)',
      'print(na)',
    ].join('\n'),
    steps: [
      {
        line: 1,
        namespaces: { global: { fabs: 'F1' } },
        memory: { F1: '<function fabs>' },
        output: '',
        note: '제어 1: fabs라는 함수가 있다는 것만 기록하고 몸통(2~6행)은 건너뜁니다.',
      },
      {
        line: 8,
        namespaces: { global: { fabs: 'F1' }, fabs: { arg: 3000 } },
        memory: { '3000': -10, F1: '<function fabs>' },
        output: '',
        note: '제어 2: fabs(-10)을 호출하면 fabs 이름공간이 생기고 arg = -10이 됩니다. 제어가 함수 몸통으로 넘어갑니다.',
      },
      {
        line: 2,
        namespaces: { global: { fabs: 'F1' }, fabs: { arg: 3000 } },
        memory: { '3000': -10, F1: '<function fabs>' },
        output: '',
        note: 'arg(-10)는 0보다 작으므로 조건이 참입니다.',
      },
      {
        line: 3,
        namespaces: { global: { fabs: 'F1' }, fabs: { arg: 3000, result: 3008 } },
        memory: { '3000': -10, '3008': 10, F1: '<function fabs>' },
        output: '',
        note: 'result = -10 * -1 = 10이 저장됩니다.',
      },
      {
        line: 6,
        namespaces: { global: { fabs: 'F1' }, fabs: { arg: 3000, result: 3008 } },
        memory: { '3000': -10, '3008': 10, F1: '<function fabs>' },
        output: '',
        note: '제어 3: return result로 값 10을 들고 호출한 자리로 돌아갑니다.',
      },
      {
        line: 8,
        namespaces: {
          global: { fabs: 'F1', na: 3008 },
          fabs: { arg: 3000, result: 3008 },
        },
        memory: { '3000': -10, '3008': 10, F1: '<function fabs>' },
        output: '',
        destroyed: 'fabs',
        note: '제어 4: fabs(-10) 자리가 10으로 바뀌어 na = 10이 됩니다. fabs 이름공간은 소멸합니다.',
      },
      {
        line: 9,
        namespaces: { global: { fabs: 'F1', na: 3008 } },
        memory: { '3008': 10, F1: '<function fabs>' },
        output: '10',
        note: 'print(na)가 10을 출력합니다.',
      },
    ],
  },
  {
    id: 'c2-nested-calls',
    title: '함수가 함수를 부를 때: funcc → funcb → funca',
    source: '강의',
    code: [
      'def funca():',
      '    print("funca 함수 호출")',
      '',
      'def funcb():',
      '    funca()',
      '    print("funcb 함수 호출")',
      '',
      'def funcc():',
      '    funcb()',
      '    print("funcc 함수 호출")',
      '',
      'funcc()',
    ].join('\n'),
    steps: [
      {
        line: 1,
        namespaces: { global: G3 },
        memory: F3,
        output: '',
        note: '1~10행: 함수 세 개를 기록만 하고 몸통은 모두 건너뜁니다.',
      },
      {
        line: 12,
        namespaces: { global: G3, funcc: {} },
        memory: F3,
        output: '',
        note: '① funcc()를 호출합니다. funcc 이름공간이 생깁니다.',
      },
      {
        line: 9,
        namespaces: { global: G3, funcc: {}, funcb: {} },
        memory: F3,
        output: '',
        note: '② funcc 안에서 funcb()를 호출합니다. funcc는 아직 끝나지 않고 기다립니다.',
      },
      {
        line: 5,
        namespaces: { global: G3, funcc: {}, funcb: {}, funca: {} },
        memory: F3,
        output: '',
        note: '③ funcb 안에서 funca()를 호출합니다. 이제 이름공간이 세 개 쌓였습니다.',
      },
      {
        line: 2,
        namespaces: { global: G3, funcc: {}, funcb: {}, funca: {} },
        memory: F3,
        output: 'funca 함수 호출',
        note: '④ funca가 출력하고 끝납니다. 제일 안쪽 함수의 출력이 가장 먼저 나옵니다.',
      },
      {
        line: 6,
        namespaces: { global: G3, funcc: {}, funcb: {} },
        memory: F3,
        output: 'funca 함수 호출\nfuncb 함수 호출',
        destroyed: 'funca',
        note: '⑤ funca가 소멸하고, funcb에서 funca()를 부른 줄의 다음 줄로 돌아와 출력합니다.',
      },
      {
        line: 10,
        namespaces: { global: G3, funcc: {} },
        memory: F3,
        output: 'funca 함수 호출\nfuncb 함수 호출\nfuncc 함수 호출',
        destroyed: 'funcb',
        note: '⑥ funcb도 끝나 소멸하고, funcc의 다음 줄이 출력됩니다.',
      },
      {
        line: 12,
        namespaces: { global: G3 },
        memory: F3,
        output: 'funca 함수 호출\nfuncb 함수 호출\nfuncc 함수 호출',
        destroyed: 'funcc',
        note: '⑦ funcc도 끝났고 더 실행할 줄이 없어 프로그램이 끝납니다.',
      },
    ],
  },
];

export const quiz: QuizQuestion[] = [
  {
    id: 'q2-1',
    question: '아래 코드를 실행하면 어떻게 될까?',
    code: 'myabs(10)\n\ndef myabs(arg):\n    return arg',
    choices: ['10이 출력된다', 'NameError 오류가 난다', '0이 출력된다', '아무 일도 일어나지 않는다'],
    answer: 2,
    explanation: '호출하는 시점에는 아직 myabs가 정의되지 않았기 때문에 NameError가 납니다.',
    checkOutput: true,
  },
  {
    id: 'q2-2',
    question: '파이썬은 코드를 어떤 순서로 읽어 실행할까?',
    choices: ['아래에서 위로', '위에서 아래로', '함수부터 먼저', '무작위 순서로'],
    answer: 2,
    explanation: '파이썬은 위에서 아래로 한 줄씩 실행합니다. 그래서 정의를 먼저 써야 합니다.',
  },
  {
    id: 'q2-3',
    question: '파이썬이 def 줄을 만났을 때 하는 일은?',
    choices: [
      '함수 몸통을 바로 실행한다',
      '함수가 있다는 것만 기록하고 몸통은 건너뛴다',
      '오류를 낸다',
      '프로그램을 끝낸다',
    ],
    answer: 2,
    explanation: '함수 몸통은 호출될 때만 실행됩니다(제어 1).',
  },
  {
    id: 'q2-4',
    question: '아래 코드의 출력 순서는?',
    code: 'def funca():\n    print("A")\n\ndef funcb():\n    funca()\n    print("B")\n\nfuncb()',
    choices: ['A\nB', 'B\nA', 'A', 'B'],
    answer: 1,
    explanation: 'funcb가 먼저 funca()를 부르므로 A가 먼저, funca가 끝난 뒤 B가 출력됩니다.',
    checkOutput: true,
  },
  {
    id: 'q2-5',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def fabs(arg):\n    if arg < 0:\n        result = arg * -1\n    else:\n        result = arg\n    return result\n\nprint(fabs(-7))',
    choices: ['-7', '7', '-1', '0'],
    answer: 2,
    explanation: '-7은 0보다 작으므로 -7 * -1 = 7을 돌려줍니다.',
    checkOutput: true,
  },
];
