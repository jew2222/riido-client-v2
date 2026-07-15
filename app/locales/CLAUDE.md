# locales/ — 번역 리소스 규칙

- 구조: `{locale}/{namespace}.json`, namespace는 Bounded Context 단위. `common` 남용 금지.
- key는 `영역.요소.상태` 안정 key (`status.inProgress`) — 문장을 key로 쓰지 않는다.
- 모든 locale이 같은 key 집합을 가져야 한다 (`pnpm i18n:check`가 검사).
- 새 namespace는 providers/i18n.ts에 배선한다. 사용자 생성 콘텐츠는 번역하지 않는다.
