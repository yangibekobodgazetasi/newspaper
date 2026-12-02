import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';
import { getManzil } from '@/lib/contact';
import { buildMetadata } from '@/lib/seo';
import styles from './page.module.scss';

const MAP_LANGS: Record<string, string> = {
  uz: 'uz_UZ',
  ru: 'ru_RU',
  en: 'en_US',
};

interface AddressPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata(props: AddressPageProps): Promise<Metadata> {
  const params = await props.params;

  const {
    locale
  } = params;

  const [t, manzil] = await Promise.all([getTranslations({ locale, namespace: 'nav' }), getManzil(locale)]);
  return buildMetadata({ locale, path: '/aloqalar/manzil', title: t('contactAddress'), description: manzil.address });
}

export default async function AddressPage(props: AddressPageProps) {
  const params = await props.params;

  const {
    locale
  } = params;

  const [t, tc] = await Promise.all([getTranslations('nav'), getTranslations('contact')]);
  const manzil = await getManzil(locale);

  // Yandex xarita vidjeti API kalitisiz ishlaydi. Koordinatalar admin panelidagi
  // "Bizning manzil" (mapLat/mapLng) dan olinadi; Yandex tartibi: uzunlik, kenglik.
  const { mapLat: lat, mapLng: lng } = manzil;
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
  const point = `${lng},${lat}`;
  const mapLang = MAP_LANGS[locale] ?? MAP_LANGS.uz;
  const widgetUrl = `https://yandex.uz/map-widget/v1/?ll=${point}&z=16&pt=${point},pm2rdm&lang=${mapLang}`;
  const yandexUrl = `https://yandex.uz/maps/?pt=${point}&z=17&l=map`;
  const googleUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return (
    <div>
      <h1 className={styles.title}>{t('contactAddress')}</h1>
      {hasCoords ? (
        <>
          <div className={styles.map}>
            <iframe
              src={widgetUrl}
              title={tc('mapTitle')}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className={styles.mapLinks}>
            <a href={yandexUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={14} />
              {tc('openInYandex')}
            </a>
            <a href={googleUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={14} />
              {tc('openInGoogle')}
            </a>
          </div>
        </>
      ) : (
        <div className={styles.map} />
      )}
      <ul className={styles.list}>
        <li><MapPin size={17} className={styles.icon} /><span>{manzil.address}</span></li>
        <li><Phone size={17} className={styles.icon} /><a href={`tel:${manzil.phone}`}>{manzil.phone}</a></li>
        <li><Mail size={17} className={styles.icon} /><a href={`mailto:${manzil.email}`}>{manzil.email}</a></li>
        <li><Clock size={17} className={styles.icon} /><span>{manzil.workingHours}</span></li>
      </ul>
    </div>
  );
}
