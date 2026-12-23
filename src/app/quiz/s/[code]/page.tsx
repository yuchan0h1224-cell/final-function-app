import { notFound } from 'next/navigation';
import { SetQuizPanel } from '../../../../components/SetQuizPanel';
import { QUIZ_SETS, getSetByCode } from '../../../../content/quizSets';

export const dynamicParams = false;

export function generateStaticParams() {
  return QUIZ_SETS.map((s) => ({ code: s.code }));
}

export default async function SetQuizPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const set = getSetByCode(code);
  if (!set) notFound();
  return <SetQuizPanel set={set} />;
}
