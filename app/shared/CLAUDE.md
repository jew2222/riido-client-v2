# shared/ — 공용 인프라 규칙

- shared는 **도메인을 모른다**: domains·pages·widgets·workflows·locales를 import하지 않는다
  (architecture:check 강제). 도메인 단어가 필요해지면 그 코드는 shared가 아니다.
- `ui-state`와 `persistence`는 서로 import 금지 — 조합은 providers/*-sync.tsx에서만.
- `api/errors.ts`: 서버 에러는 ClientApiError로 normalize, 분기는 code로만.
- `api/graphql/generated/**`는 읽기 전용 — 직접 수정 금지.
