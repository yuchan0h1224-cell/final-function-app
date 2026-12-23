import type { Concept, Example, QuizQuestion } from '../types/learning';

// 단원 6. 리스트·딕셔너리를 매개변수로 (기말과제 요구 항목 보충)

export const concepts: Concept[] = [
  {
    id: 'c6-list-arg',
    title: '리스트를 인수로 넘기기',
    source: '보충',
    summary:
      '리스트 전체가 인수 1개로 넘어간다. 매개변수는 그 리스트를 가리키므로, 함수 안에서 for나 [번호]로 값을 꺼내 쓴다.',
    codeSnippet: 'def ftotal(nums):\n    ...\nftotal([80, 90, 70])\n# nums ← [80, 90, 70]',
  },
  {
    id: 'c6-dict-arg',
    title: '딕셔너리를 인수로 넘기기',
    source: '보충',
    summary:
      '여러 정보를 "키: 값"으로 묶어 한 번에 넘길 수 있다. 함수 안에서는 info["키"]로 값을 꺼낸다.',
    codeSnippet: 'def fintro(info):\n    print(info["name"])\n\nst = {"name": "철수"}\nfintro(st)',
  },
  {
    id: 'c6-same-object',
    title: '같은 리스트를 가리킨다',
    source: '보충',
    summary:
      '리스트를 넘기면 복사본이 아니라 같은 리스트(같은 메모리 주소)를 가리킨다. 그래서 함수 안에서 append로 바꾸면 함수 밖의 리스트도 바뀐다.',
    bullets: ['숫자·문자열은 함수 안에서 바꿔도 밖이 그대로지만, 리스트·딕셔너리는 내용이 바뀐다.'],
  },
];

const FN_T = { F1: '<function ftotal>' };

export const examples: Example[] = [
  {
    id: 'c6-list-total',
    title: '리스트를 넘겨 합계 구하기: ftotal(scores)',
    source: '보충',
    code: [
      'def ftotal(nums):',
      '    s = 0',
      '    for n in nums:',
      '        s = s + n',
      '    return s',
      '',
      'scores = [80, 90, 70]',
      'result = ftotal(scores)',
      'print(result)',
    ].join('\n'),
    steps: [
      {
        line: 1,
        namespaces: { global: { ftotal: 'F1' } },
        memory: { ...FN_T },
        output: '',
        note: 'ftotal 함수를 기록만 하고 몸통은 건너뜁니다.',
      },
      {
        line: 7,
        namespaces: { global: { ftotal: 'F1', scores: 4000 } },
        memory: { ...FN_T, '4000': '[80, 90, 70]' },
        output: '',
        note: '리스트 [80, 90, 70]이 메모리 4000번지에 만들어지고, scores가 그 주소를 가리킵니다.',
      },
      {
        line: 8,
        namespaces: {
          global: { ftotal: 'F1', scores: 4000 },
          ftotal: { nums: 4000 },
        },
        memory: { ...FN_T, '4000': '[80, 90, 70]' },
        output: '',
        note: 'ftotal(scores) 호출: 매개변수 nums도 같은 4000번지를 가리킵니다. 리스트 전체가 인수 1개로 넘어간 것입니다.',
      },
      {
        line: 4,
        namespaces: {
          global: { ftotal: 'F1', scores: 4000 },
          ftotal: { nums: 4000, n: 3016, s: 3024 },
        },
        memory: { ...FN_T, '4000': '[80, 90, 70]', '3016': 70, '3024': 240 },
        output: '',
        note: 'for문이 리스트에서 80, 90, 70을 차례로 꺼내 s에 더합니다. 다 돌면 s = 240.',
      },
      {
        line: 8,
        namespaces: { global: { ftotal: 'F1', scores: 4000, result: 3024 } },
        memory: { ...FN_T, '4000': '[80, 90, 70]', '3024': 240 },
        output: '',
        note: 'return s로 240을 돌려주고 ftotal 이름공간은 사라집니다. result가 240을 가리킵니다.',
        destroyed: 'ftotal',
      },
      {
        line: 9,
        namespaces: { global: { ftotal: 'F1', scores: 4000, result: 3024 } },
        memory: { ...FN_T, '4000': '[80, 90, 70]', '3024': 240 },
        output: '240',
        note: 'print(result) → 240',
      },
    ],
  },
  {
    id: 'c6-dict-intro',
    title: '딕셔너리를 넘겨 자기소개: fintro(student)',
    source: '보충',
    code: [
      'def fintro(info):',
      '    print(info["name"], "학생은", info["age"], "살")',
      '',
      'student = {"name": "철수", "age": 20}',
      'fintro(student)',
    ].join('\n'),
    steps: [
      {
        line: 1,
        namespaces: { global: { fintro: 'F1' } },
        memory: { F1: '<function fintro>' },
        output: '',
        note: 'fintro 함수를 기록합니다.',
      },
      {
        line: 4,
        namespaces: { global: { fintro: 'F1', student: 5000 } },
        memory: { F1: '<function fintro>', '5000': "{'name': '철수', 'age': 20}" },
        output: '',
        note: '딕셔너리가 5000번지에 만들어집니다. "name"과 "age" 두 정보가 한 묶음입니다.',
      },
      {
        line: 5,
        namespaces: { global: { fintro: 'F1', student: 5000 }, fintro: { info: 5000 } },
        memory: { F1: '<function fintro>', '5000': "{'name': '철수', 'age': 20}" },
        output: '',
        note: 'fintro(student) 호출: 매개변수 info가 같은 딕셔너리(5000번지)를 가리킵니다.',
      },
      {
        line: 2,
        namespaces: { global: { fintro: 'F1', student: 5000 }, fintro: { info: 5000 } },
        memory: { F1: '<function fintro>', '5000': "{'name': '철수', 'age': 20}" },
        output: '철수 학생은 20 살',
        note: 'info["name"] → 철수, info["age"] → 20. 키로 값을 꺼내 출력합니다.',
      },
      {
        line: 5,
        namespaces: { global: { fintro: 'F1', student: 5000 } },
        memory: { F1: '<function fintro>', '5000': "{'name': '철수', 'age': 20}" },
        output: '철수 학생은 20 살',
        note: '함수가 끝나 fintro 이름공간이 사라집니다. 딕셔너리는 student가 계속 가리킵니다.',
        destroyed: 'fintro',
      },
    ],
  },
  {
    id: 'c6-list-append',
    title: '함수 안에서 리스트를 바꾸면 밖도 바뀐다',
    source: '보충',
    code: [
      'def fadd_item(items):',
      '    items.append(4)',
      '',
      'nums = [1, 2, 3]',
      'fadd_item(nums)',
      'print(nums)',
    ].join('\n'),
    steps: [
      {
        line: 4,
        namespaces: { global: { fadd_item: 'F1', nums: 4000 } },
        memory: { F1: '<function fadd_item>', '4000': '[1, 2, 3]' },
        output: '',
        note: '함수를 기록하고, nums가 리스트 [1, 2, 3](4000번지)을 가리킵니다.',
      },
      {
        line: 5,
        namespaces: { global: { fadd_item: 'F1', nums: 4000 }, fadd_item: { items: 4000 } },
        memory: { F1: '<function fadd_item>', '4000': '[1, 2, 3]' },
        output: '',
        note: '호출: items와 nums가 같은 4000번지를 가리킵니다. 복사본이 아닙니다.',
      },
      {
        line: 2,
        namespaces: { global: { fadd_item: 'F1', nums: 4000 }, fadd_item: { items: 4000 } },
        memory: { F1: '<function fadd_item>', '4000': '[1, 2, 3, 4]' },
        output: '',
        note: 'items.append(4): 4000번지의 리스트 자체에 4가 붙습니다.',
      },
      {
        line: 6,
        namespaces: { global: { fadd_item: 'F1', nums: 4000 } },
        memory: { F1: '<function fadd_item>', '4000': '[1, 2, 3, 4]' },
        output: '[1, 2, 3, 4]',
        note: '함수는 끝났지만 같은 리스트를 바꿨으므로 nums도 [1, 2, 3, 4]입니다.',
        destroyed: 'fadd_item',
      },
    ],
  },
];

export const quiz: QuizQuestion[] = [
  {
    id: 'q6-1',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def fsum(nums):\n    return nums[0] + nums[1]\n\nprint(fsum([3, 5]))',
    choices: ['35', '8', '[3, 5]', '오류가 난다'],
    answer: 2,
    explanation: '리스트 [3, 5]가 nums로 들어가고, nums[0] + nums[1] = 3 + 5 = 8을 돌려줍니다.',
    checkOutput: true,
  },
  {
    id: 'q6-2',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def fname(info):\n    return info["name"]\n\nprint(fname({"name": "영희", "age": 21}))',
    choices: ['name', '영희', '21', 'age'],
    answer: 2,
    explanation: '딕셔너리에서 키 "name"에 들어 있는 값은 "영희"입니다.',
    checkOutput: true,
  },
  {
    id: 'q6-3',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def fcount(items):\n    return len(items)\n\nprint(fcount(["사과", "배", "감"]))',
    choices: ['1', '3', '사과', '오류가 난다'],
    answer: 2,
    explanation: '리스트 1개가 인수로 넘어가고, 그 안에 든 값은 3개라서 len은 3입니다.',
    checkOutput: true,
  },
  {
    id: 'q6-4',
    question: '아래 코드를 실행하면 무엇이 출력될까?',
    code: 'def fadd(items):\n    items.append(9)\n\nnums = [1, 2]\nfadd(nums)\nprint(nums)',
    choices: ['[1, 2]', '[1, 2, 9]', '[9]', '오류가 난다'],
    answer: 2,
    explanation: 'items와 nums는 같은 리스트를 가리키므로, 함수 안에서 붙인 9가 밖에서도 보입니다.',
    checkOutput: true,
  },
  {
    id: 'q6-5',
    question: '딕셔너리를 인수로 받은 함수 안에서 "age" 값을 꺼내는 올바른 방법은?',
    code: 'def fshow(info):\n    print(______)\n\nfshow({"name": "민수", "age": 19})',
    choices: ['info["age"]', 'info.age()', 'age[info]', 'info(age)'],
    answer: 1,
    explanation: '딕셔너리는 변수["키"] 형태로 값을 꺼냅니다.',
  },
];
