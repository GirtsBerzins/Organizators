import { useEffect, useState } from 'react';
import { Button, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '../../src/components/Screen';
import { getLanguagePreference, setAppLanguage } from '../../src/i18n';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const [preference, setPreference] = useState<'system' | 'en' | 'lv' | 'ru'>('system');

  useEffect(() => {
    getLanguagePreference().then((value) => setPreference(value));
  }, []);

  const changeLanguage = async (value: 'system' | 'en' | 'lv' | 'ru') => {
    await setAppLanguage(value);
    setPreference(value);
  };

  return (
    <Screen title={t('settings.title')} subtitle={t('settings.subtitle')}>
      <Text style={{ color: '#d1d5db' }}>
        {t('settings.current', {
          value: i18n.language === 'lv' ? t('settings.lv') : i18n.language === 'ru' ? t('settings.ru') : t('settings.en'),
        })}
      </Text>
      <View style={{ gap: 8 }}>
        <Button
          title={`${t('settings.system')} ${preference === 'system' ? '✓' : ''}`}
          onPress={() => changeLanguage('system')}
        />
        <Button title={`${t('settings.en')} ${preference === 'en' ? '✓' : ''}`} onPress={() => changeLanguage('en')} />
        <Button title={`${t('settings.lv')} ${preference === 'lv' ? '✓' : ''}`} onPress={() => changeLanguage('lv')} />
        <Button title={`${t('settings.ru')} ${preference === 'ru' ? '✓' : ''}`} onPress={() => changeLanguage('ru')} />
      </View>
    </Screen>
  );
}
