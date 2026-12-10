import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import IssueCard from '@/components/cards/IssueCard';
import { getAllIssues } from '@/lib/issues';
import { countIssueNumbers } from '@/lib/issueNumber';
import { buildMetadata } from '@/lib/seo';
import type { Issue } from '@/types';
import styles from './page.module.scss';

interface IssuesArchivePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata(props: IssuesArchivePageProps): Promise<Metadata> {
  const params = await props.params;

  const {
    locale
  } = params;

  const t = await getTranslations({ locale });
  return buildMetadata({ locale, path: '/sonlar-arxivi', title: t('nav.issues'), description: t('issues.archiveLead') });
}

export default async function IssuesArchivePage(props: IssuesArchivePageProps) {
  const params = await props.params;

  const {
    locale
  } = params;

  const t = await getTranslations({ locale });
  const issues = await getAllIssues();

  const byYear = issues.reduce<Record<string, Issue[]>>((acc, issue) => {
    const year = issue.date.slice(0, 4);
    (acc[year] ||= []).push(issue);
    return acc;
  }, {});

  // Joriy yil va 2025-yil sonlar hali qo'shilmagan bo'lsa ham doim ko'rinadi.
  for (const year of [String(new Date().getFullYear()), '2025']) byYear[year] ||= [];

  return (
    <main className={styles.main}>
      <Breadcrumbs items={[{ label: t('nav.issues') }]} />
      <h1 className={styles.title}>{t('nav.issues')}</h1>
      <p className={styles.lead}>
        {t('issues.archiveLead')}
      </p>

      {Object.entries(byYear)
        .sort(([a], [b]) => (a < b ? 1 : -1))
        .map(([year, yearIssues]) => (
          <details key={year} className={styles.yearBlock}>
            <summary className={styles.yearSummary}>
              <h2 className={styles.year}>{t('issues.yearHeading', { year })}</h2>
              <span className={styles.yearCount}>{t('issues.yearCount', { count: countIssueNumbers(yearIssues) })}</span>
              <span className={styles.chevron} aria-hidden="true" />
            </summary>
            {yearIssues.length > 0 ? (
              <div className={styles.grid}>
                {yearIssues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} compact />
                ))}
              </div>
            ) : (
              <p className={styles.empty}>{t('issues.yearEmpty')}</p>
            )}
          </details>
        ))}
    </main>
  );
}
