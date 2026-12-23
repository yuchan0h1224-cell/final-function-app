import { notFound } from 'next/navigation';
import { categories } from '../../../content';
import { LearnView } from '../../../components/LearnView';

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((cat) => ({ category: cat.id }));
}

export default async function LearnCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const data = categories.find((c) => c.id === category);
  if (!data) notFound();
  return <LearnView category={data} />;
}
