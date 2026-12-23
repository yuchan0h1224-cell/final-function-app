import Link from 'next/link';
import { QuestionBankView } from '../../components/QuestionBankView';
import { SHOW_QUESTION_BANK } from '../../content/quizSets';

export default function BankPage() {
  if (!SHOW_QUESTION_BANK) {
    return (
      <div className="category-view">
        <header className="category-header">
          <span className="category-header__eyebrow">문제 은행</span>
          <h2 className="category-header__title">지금은 닫혀 있어요</h2>
        </header>
        <p className="home-intro">
          문제 풀이 기간에는 정답이 보이지 않도록 문제 은행을 닫아 두었습니다.{' '}
          <Link href="/learn/">학습창</Link>에서 개념과 애니메이션을 복습하세요.
        </p>
      </div>
    );
  }
  return <QuestionBankView />;
}
