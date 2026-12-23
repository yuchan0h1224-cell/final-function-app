import type { CategoryData } from '../types/learning';
import * as cat1 from './category1';
import * as cat2 from './category2';
import * as cat3 from './category3';
import * as cat4 from './category4';
import * as cat5 from './category5';
import * as cat6 from './category6';

export const categories: CategoryData[] = [
  {
    id: 'cat1',
    number: 1,
    title: '함수 정의와 호출',
    concepts: cat1.concepts,
    examples: cat1.examples,
    quiz: cat1.quiz,
  },
  {
    id: 'cat2',
    number: 2,
    title: '호출 순서와 제어 흐름',
    concepts: cat2.concepts,
    examples: cat2.examples,
    quiz: cat2.quiz,
  },
  {
    id: 'cat3',
    number: 3,
    title: '메모리·이름공간과 return',
    concepts: cat3.concepts,
    examples: cat3.examples,
    quiz: cat3.quiz,
  },
  {
    id: 'cat4',
    number: 4,
    title: 'SWAP과 전역·지역 변수',
    concepts: cat4.concepts,
    examples: cat4.examples,
    quiz: cat4.quiz,
  },
  {
    id: 'cat5',
    number: 5,
    title: '디폴트 매개변수',
    concepts: cat5.concepts,
    examples: cat5.examples,
    quiz: cat5.quiz,
  },
  {
    id: 'cat6',
    number: 6,
    title: '리스트·딕셔너리 매개변수',
    concepts: cat6.concepts,
    examples: cat6.examples,
    quiz: cat6.quiz,
  },
];
