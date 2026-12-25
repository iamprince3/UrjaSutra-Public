import { useTranslations } from 'next-intl';

export function StepProgress({ current = 1 }: { current?: 1 | 2 | 3 }) {
  const t = useTranslations('components');
  const stages = [t('stageOne'), t('stageTwo'), t('stageThree')];
  return (
    <ol className="grid gap-2 sm:grid-cols-3" aria-label={t('progressTitle')}>
      {stages.map((stage, index) => {
        const step = index + 1;
        const active = step <= current;
        return <li key={stage} className={`rounded-[var(--radius-sm)] border p-3 text-sm ${active ? 'border-[var(--green-600)] bg-[var(--green-50)] text-[var(--green-900)]' : 'border-[var(--border)] muted'}`}><span className="me-2 font-semibold">{step}</span>{stage}</li>;
      })}
    </ol>
  );
}
