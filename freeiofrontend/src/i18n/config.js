import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
// Import all translations
import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import de from './locales/de.json';
import it from './locales/it.json';
import pt from './locales/pt.json';
import ru from './locales/ru.json';
import pl from './locales/pl.json';
import tr from './locales/tr.json';
import ar from './locales/ar.json';
import zh from './locales/zh.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import th from './locales/th.json';
import vi from './locales/vi.json';
import id from './locales/id.json';
import ms from './locales/ms.json';

const resources = {
  en: { translation: en },
  es: { translation: es },
  fr: { translation: fr },
  de: { translation: de },
  it: { translation: it },
  pt: { translation: pt },
  ru: { translation: ru },
  pl: { translation: pl },
  tr: { translation: tr },
  ar: { translation: ar },
  zh: { translation: zh },
  ja: { translation: ja },
  ko: { translation: ko },
  th: { translation: th },
  vi: { translation: vi },
  id: { translation: id },
  ms: { translation: ms }
};

const storedLang = localStorage.getItem('selected_language') || localStorage.getItem('preferred_language');
let defaultLng = 'en';
if (storedLang) {
  try {
    const parsed = JSON.parse(storedLang);
    defaultLng = parsed.code || 'en';
  } catch (e) {
    defaultLng = storedLang;
  }
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    lng: defaultLng,
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
