import i18n from 'i18next';

import type { AppLocale } from './config';

// 판단은 stable code, 표시는 이 resolver. stable code -> locale label.
// 사용자 생성 콘텐츠(직접 지은 이름 등)는 번역하지 않고 원문을 그대로 쓴다.
// unknown code는 raw code로 fallback — 크래시 대신 안전한 표시.
export function getLabel(
  namespace: string,
  code: string,
  locale?: AppLocale,
): string {
  return i18n.t(code, { ns: namespace, lng: locale, defaultValue: code });
}
