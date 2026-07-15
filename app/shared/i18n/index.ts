import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import commonEn from '~/locales/en/common.json';
import workEn from '~/locales/en/work.json';
import commonKo from '~/locales/ko/common.json';
import workKo from '~/locales/ko/work.json';

// locale 우선순위: querystring -> localStorage -> navigator -> ko fallback.
// namespace는 Bounded Context 단위(common · work …). common 남용 금지.
// 로그인 앱이므로 /ko /en 경로 라우팅 대신 사용자 설정 기반으로 언어를 정한다.
export const FALLBACK_LOCALE = 'ko';
export const SUPPORTED_LOCALES = ['ko', 'en'] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ko: { common: commonKo, work: workKo },
      en: { common: commonEn, work: workEn },
    },
    fallbackLng: FALLBACK_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    ns: ['common', 'work'],
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    detection: { order: ['querystring', 'localStorage', 'navigator'] },
  });

export default i18n;
