import { create } from 'zustand';

export type SupportedLocale = 'en' | 'es';

interface LocaleState {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  t: (en: string, es: string) => string;
}

const initialLocale = ((): SupportedLocale => {
  const saved = localStorage.getItem('collecta_locale');
  return saved === 'es' ? 'es' : 'en';
})();

export const useLocaleStore = create<LocaleState>((set, get) => ({
  locale: initialLocale,
  setLocale: (locale) => {
    localStorage.setItem('collecta_locale', locale);
    set({ locale });
  },
  t: (en, es) => (get().locale === 'es' ? es : en),
}));
