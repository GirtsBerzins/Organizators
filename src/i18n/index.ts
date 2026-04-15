import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const LANGUAGE_KEY = 'app_language_override';
const SUPPORTED_LANGUAGES = ['en', 'lv', 'ru'] as const;
type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
let initPromise: Promise<void> | null = null;

async function loadLocale(lng: SupportedLanguage) {
  switch (lng) {
    case 'lv':
      return (await import('./locales/lv.json')).default;
    case 'ru':
      return (await import('./locales/ru.json')).default;
    default:
      return (await import('./locales/en.json')).default;
  }
}

function getSystemLanguage(): SupportedLanguage {
  const locale = getLocales()[0];
  const code = locale?.languageCode?.toLowerCase();
  if (code === 'lv') {
    return 'lv';
  }
  if (code === 'ru') {
    return 'ru';
  }
  return 'en';
}

async function getInitialLanguage(): Promise<SupportedLanguage> {
  const override = await AsyncStorage.getItem(LANGUAGE_KEY);
  if (override === 'en' || override === 'lv' || override === 'ru') {
    return override;
  }
  return getSystemLanguage();
}

export async function initI18n() {
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const lng = await getInitialLanguage();
    if (i18n.isInitialized) {
      if (i18n.language !== lng) {
        await i18n.changeLanguage(lng);
      }
      return;
    }

    const translation = await loadLocale(lng);
    await i18n.use(initReactI18next).init({
      resources: { [lng]: { translation } },
      lng,
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
      react: {
        useSuspense: false,
      },
    });
  })();

  return initPromise;
}

export async function setAppLanguage(language: SupportedLanguage | 'system') {
  const targetLanguage = language === 'system' ? getSystemLanguage() : language;

  if (language === 'system') {
    await AsyncStorage.removeItem(LANGUAGE_KEY);
  } else {
    await AsyncStorage.setItem(LANGUAGE_KEY, language);
  }

  if (!i18n.hasResourceBundle(targetLanguage, 'translation')) {
    const translation = await loadLocale(targetLanguage);
    i18n.addResourceBundle(targetLanguage, 'translation', translation);
  }

  if (i18n.language !== targetLanguage) {
    await i18n.changeLanguage(targetLanguage);
  }

  if (!initPromise) {
    initPromise = Promise.resolve();
  }
}

export async function getLanguagePreference() {
  const override = await AsyncStorage.getItem(LANGUAGE_KEY);
  if (override === 'en' || override === 'lv' || override === 'ru') {
    return override;
  }
  return 'system';
}
