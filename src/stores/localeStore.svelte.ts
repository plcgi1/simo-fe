import { ru } from '../i18n/ru';
import type { Translations } from '../i18n/ru';
import { en } from '../i18n/en';

export type Locale = 'en' | 'ru';

function createLocaleStore() {
  let locale = $state<Locale>('ru');
  const t = $derived<Translations>(locale === 'ru' ? ru : en);

  return {
    get locale() { return locale; },
    get t() { return t; },
    setLocale(newLocale: Locale) {
      locale = newLocale;
    },
  };
}

export const localeStore = createLocaleStore();
