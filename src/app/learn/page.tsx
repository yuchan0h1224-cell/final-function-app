import Link from 'next/link';
import { categories } from '../../content';

export default function LearnIndexPage() {
  return (
    <div className="category-view">
      <header className="category-header">
        <span className="category-header__eyebrow">① 개념·애니메이션</span>
        <h2 className="category-header__title">단원을 고르세요</h2>
      </header>
      <div className="example-list">
        {categories.map((cat) => (
          <div key={cat.id} className="example-card">
            <div className="example-card__info">
              <h4 className="example-card__title">
                {cat.number}. {cat.title}
              </h4>
              <span className="example-card__steps">
                {cat.examples.map((ex) => ex.title).join(' · ')}
              </span>
            </div>
            <Link href={`/learn/${cat.id}/`} className="btn btn--primary">
              ▶ 보러 가기
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
