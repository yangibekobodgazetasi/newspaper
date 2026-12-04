import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import NewTopicForm from '@/components/services/NewTopicForm';
import ForumTopicItem from '@/components/services/ForumTopicItem';
import { getForumTopics } from '@/lib/services';
import { buildMetadata } from '@/lib/seo';
import styles from '../../aloqalar/page.module.scss';

interface ForumPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata(props: ForumPageProps): Promise<Metadata> {
  const params = await props.params;

  const {
    locale
  } = params;

  const t = await getTranslations({ locale });
  return buildMetadata({ locale, path: '/xizmatlar/forum', title: t('nav.servicesForum'), description: t('services.forumLead') });
}

export default async function ForumPage() {
  const t = await getTranslations();
  const locale = await getLocale();
  const topics = await getForumTopics(20, locale);
  return (
    <div>
      <h1 className={styles.title}>{t('nav.servicesForum')}</h1>
      <p className={styles.lead}>{t('services.forumLead')}</p>
      <NewTopicForm />
      <h2 className="sr-only">{t('a11y.forumTopics')}</h2>
      <div>
        {topics.map((topic) => (
          <ForumTopicItem key={topic.id} topic={topic} />
        ))}
      </div>
    </div>
  );
}
