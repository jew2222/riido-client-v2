import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import commonEn from '~/locales/en/common.json';
import errorEn from '~/locales/en/error.json';
import navigationEn from '~/locales/en/navigation.json';
import workEn from '~/locales/en/work.json';
import commonKo from '~/locales/ko/common.json';
import errorKo from '~/locales/ko/error.json';
import navigationKo from '~/locales/ko/navigation.json';
import workKo from '~/locales/ko/work.json';
import { FALLBACK_LOCALE, SUPPORTED_LOCALES } from '~/shared/i18n';

// locale 우선순위: querystring -> localStorage -> navigator -> ko fallback.
// namespace는 Bounded Context 단위(common · work …). common 남용 금지.
// 로그인 앱이므로 /ko /en 경로 라우팅 대신 사용자 설정 기반으로 언어를 정한다.
// 새 Context가 생기면 이 파일에 namespace만 추가한다 (shared·domain 코드 불변).
void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ko: {
        common: commonKo,
        error: errorKo,
        work: workKo,
        navigation: navigationKo,
      },
      en: {
        common: commonEn,
        error: errorEn,
        work: workEn,
        navigation: navigationEn,
      },
    },
    fallbackLng: FALLBACK_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    ns: ['common', 'error', 'work', 'navigation'],
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    detection: { order: ['querystring', 'localStorage', 'navigator'] },
  });

export default i18n;

// html lang을 현재 locale에 맞춰 갱신 (접근성·SEO·번역기 힌트)
i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
});
