import type { Concept, Example, QuizQuestion } from '../types/learning';

// 단원 5. 디폴트 매개변수 (강의3)

export const concepts: Concept[] = [
  {
    id: 'c5-count',
    title: '인수와 매개변수는 개수가 맞아야 한다',
    source: '강의',
    summary: '인수와 매개변수는 1대1로 짝지어지므로 개수가 다르면 TypeError가 난다.',
    codeSnippet:
      "def persona(width, height): ...\npersona()   # TypeError: persona() missing 2 required\n            #   positional arguments: 'width' and 'height'",
  },
  {
    id: 'c5-default',
    title: '디폴트 매개변수',
    source: '강의',
    summary: '매개변수에 기본값을 정해 두면, 인수를 빠뜨렸을 때 그 기본값을 쓴다.',
    codeSnippet: 'def 함수명(매개변수1=기본값1, 매개변수2=기본값2):',
    bullets: ['나중에 클래스에서 객체를 만들 때도 쓰이는 개념이다.'],
  },
  {
    id: 'c5-overwrite',
    title: '같은 이름으로 다시 def하면?',
    source: '보충',
    summary:
      '파이썬은 같은 이름의 함수를 다시 정의하면 앞의 것을 덮어쓴다. 그래서 인수 개수가 다른 호출을 모두 받으려면 디폴트 매개변수를 쓴다.',
  },
];

const FN = { F1: '<function persona>', F2: '<function personb>' };
const G = { persona: 'F1', personb: 'F2' };

export const examples: Example[] = [
  {
    id: 'c5-missing-args',
    title: '기본값이 없을 때: persona()에서 오류',
    source: '강의',
    code: [
      'def persona(width, height):',
      '    print("함수디폴트값없음,width=", width, "height=", height)',
      '',
      'def personb(width=4, height=3):',
      '    print("함수디폴트값설정width=", width, "height=", height)',
      '',
      'persona(10, 20)',
      'persona()',
      'personb()',
    ].join('\n'),
    steps: [
      {
        line: 4,
        namespaces: { global: G },
        memory: { '3000': 4, '3008': 3, ...FN },
        output: '',
        note: '두 함수를 기록합니다. personb의 기본값 4와 3도 이때 미리 만들어 둡니다.',
      },
      {
        line: 7,
        namespaces: { global: G, persona: { width: 3016, height: 3024 } },
        memory: { '3000': 4, '3008': 3, '3016': 10, '3024': 20, ...FN },
        output: '함수디폴트값없음,width= 10 height= 20',
        note: 'persona(10, 20): 인수 2개가 매개변수 2개에 1대1로 들어가 정상 출력됩니다.',
      },
      {
        line: 8,
        namespaces: { global: G },
        memory: { '3000': 4, '3008': 3, ...FN },
        output:
          "함수디폴트값없음,width= 10 height= 20\nTraceback (most recent call last):\n  File \"main.py\", line 8, in <module>\nTypeError: persona() missing 2 required positional arguments: 'width' and 'height'",
        isError: true,
        note: 'persona(): 인수가 0개인데 매개변수는 2개이고 기본값도 없어서 TypeError가 납니다. 오류 때문에 personb()는 실행되지 못합니다.',
      },
    ],
  },
  {
    id: 'c5-default-fix',
    title: '디폴트 매개변수로 해결 (수정 코드 2)',
    source: '강의',
    code: [
      'def persona(width=11, height=21):',
      '    print("함수디폴트값없음,width=", width, "height=", height)',
      '',
      'def personb(width=4, height=3):',
      '    print("함수디폴트값설정width=", width, "height=", height)',
      '',
      'persona(10, 20)',
      'persona()',
      'personb()',
    ].join('\n'),
    steps: [
      {
        line: 4,
        namespaces: { global: G },
        memory: { '3000': 11, '3008': 21, '3016': 4, '3024': 3, ...FN },
        output: '',
        note: '이번에는 persona에도 기본값(11, 21)을 정해 두었습니다.',
      },
      {
        line: 7,
        namespaces: { global: G, persona: { width: 3032, height: 3040 } },
        memory: { '3000': 11, '3008': 21, '3016': 4, '3024': 3, '3032': 10, '3040': 20, ...FN },
        output: '함수디폴트값없음,width= 10 height= 20',
        note: 'persona(10, 20): 인수를 주면 기본값 대신 인수(10, 20)를 씁니다.',
      },
      {
        line: 8,
        namespaces: { global: G, persona: { width: 3000, height: 3008 } },
        memory: { '3000': 11, '3008': 21, '3016': 4, '3024': 3, ...FN },
        output: '함수디폴트값없음,width= 10 height= 20\n함수디폴트값없음,width= 11 height= 21',
        note: 'persona(): 인수가 없으니 width, height가 기본값 11, 21을 가리킵니다. 오류가 나지 않습니다.',
      },
      {
        line: 9,
        namespaces: { global: G, personb: { width: 3016, height: 3024 } },
        memory: { '3000': 11, '3008': 21, '3016': 4, '3024': 3, ...FN },
        output:
          '함수디폴트값없음,width= 10 height= 20\n함수디폴트값없음,width= 11 height= 21\n함수디폴트값설정width= 4 height= 3',
        note: 'personb(): 마찬가지로 기본값 4, 3을 씁니다.',
      },
    ],
  },
];

export const quiz: QuizQuestion[] = [
  {
    id: 'q5-1',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def area(width=4, height=3):\n    print(width, height)\n\narea()',
    choices: ['4 3', '0 0', 'TypeError 오류가 난다', 'width height'],
    answer: 1,
    explanation: '인수가 없으니 기본값 4, 3을 씁니다.',
    checkOutput: true,
  },
  {
    id: 'q5-2',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def area(width=4, height=3):\n    print(width, height)\n\narea(10)',
    choices: ['4 3', '10 3', '10 10', 'TypeError 오류가 난다'],
    answer: 2,
    explanation: '첫 번째 매개변수 width에만 10이 들어가고, height는 기본값 3을 씁니다.',
    checkOutput: true,
  },
  {
    id: 'q5-3',
    question: '기본값이 없는 함수를 인수 없이 부르면?',
    code: 'def persona(width, height):\n    print(width, height)\n\npersona()',
    choices: ['0 0', 'None None', 'TypeError 오류가 난다', '아무것도 출력되지 않는다'],
    answer: 3,
    explanation: '매개변수 2개에 들어갈 인수가 없어서 TypeError가 납니다.',
    checkOutput: true,
  },
  {
    id: 'q5-4',
    question: '디폴트 매개변수를 올바르게 쓴 것은?',
    choices: ['def f(width:4):', 'def f(width=4):', 'def f(4=width):', 'def f(width==4):'],
    answer: 2,
    explanation: '형식은 "매개변수=기본값"입니다.',
  },
  {
    id: 'q5-5',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def fget(nums=[0]):\n    return nums\n\nprint(fget([1, 2, 3]))',
    choices: ['[0]', '[1, 2, 3]', '[0, 1, 2, 3]', '오류가 난다'],
    answer: 2,
    explanation: '인수 [1, 2, 3]을 넘겼으므로 기본값 [0] 대신 그 리스트를 돌려줍니다.',
    checkOutput: true,
  },
];
