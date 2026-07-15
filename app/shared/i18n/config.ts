// i18n 공통 상수. 리소스(namespace JSON) 조합은 providers/i18n.ts가 담당한다
// — shared는 도메인 라벨을 알면 안 되기 때문 (architecture:check가 강제).
export const FALLBACK_LOCALE = 'ko';
export const SUPPORTED_LOCALES = ['ko', 'en'] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];
