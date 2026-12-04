import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';
import { convertUzContent } from '../lib/uzAlphabet';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  const messages = (await import(`../messages/${locale}.json`)).default;

  return {
    locale,
    // O'zbekcha interfeys matnlari yangi alifboda ko'rsatiladi (o' → ö, sh → ş ...).
    messages: locale === 'uz' ? convertUzContent(messages) : messages,
  };
});
