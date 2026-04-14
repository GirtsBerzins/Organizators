import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import lv from './locales/lv.json';
import ru from './locales/ru.json';

const LANGUAGE_KEY = 'app_language_override';
const SUPPORTED_LANGUAGES = ['en', 'lv', 'ru'] as const;
type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
const resources = { en: { translation: en }, lv: { translation: lv }, ru: { translation: ru } };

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
  const lng = await getInitialLanguage();
  if (i18n.isInitialized) {
    await i18n.changeLanguage(lng);
    return;
  }

  await i18n.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });
}

export async function setAppLanguage(language: SupportedLanguage | 'system') {
  if (language === 'system') {
    await AsyncStorage.removeItem(LANGUAGE_KEY);
    await i18n.changeLanguage(getSystemLanguage());
    return;
  }
  await AsyncStorage.setItem(LANGUAGE_KEY, language);
  await i18n.changeLanguage(language);
}

export async function getLanguagePreference() {
  const override = await AsyncStorage.getItem(LANGUAGE_KEY);
  if (override === 'en' || override === 'lv' || override === 'ru') {
    return override;
  }
  return 'system';
}
