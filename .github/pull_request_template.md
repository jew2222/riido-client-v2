<!--
이 템플릿은 사람과 AI 에이전트가 함께 사용한다.
AI 규칙: 각 항목은 실제 변경·실행 결과로만 채운다. 추측으로 체크하지 않는다.
확인 못 한 항목은 비우지 말고 "미확인"이라고 명시한다.
아키텍처 근거: docs/architecture/frontend-architecture.md · 상시 규칙: AGENTS.md.
-->

## 무엇을 / 왜
<!-- 무엇이 문제였고 왜 이 방법으로 바꿨는지 1~3줄. "무엇을 했다"가 아니라 "왜 필요했다". -->

## 변경 범위
- Bounded Context / Slice: <!-- 예: work-management / queries/work-list, commands/change-work-status -->
- 영향 화면(Riido 화면 기준, 코드 변수 아님):

## 검증 — 실행 결과 기준 (추측 금지)
<!-- AI: .claude/settings.json allow에 있는 명령을 실제로 돌린 뒤 체크한다. -->
- [ ] `pnpm architecture:check` 통과
- [ ] `pnpm lint` 통과
- [ ] `pnpm test` 통과
- [ ] `pnpm typecheck` 통과
- [ ] `pnpm build` 통과
- [ ] 수동 확인 경로/시나리오: <!-- 없으면 "없음" -->

## 아키텍처 확인 (frontend-architecture.md)
- [ ] Context 밖에서는 `domains/<context>/index.ts` Public API만 import (deep import 없음)
- [ ] 읽기는 Query, 서버 원본 변경은 Command에 배치 (책임 혼합 없음)
- [ ] queryKey/mutationKey는 `query-keys.ts` factory 사용 (인라인 배열 없음)
- [ ] 상태 소유권 준수: 서버=React Query · 공유 화면=URL · 가까운 UI=React state · 먼 UI=Zustand
- [ ] 판단 = stable code / 표시 = i18n label (하드코딩 문구 없음)
- [ ] 새 문자열·key는 상수/namespace로 (매직 문자열 없음)

## AI 관여도 <!-- 하나만 체크 -->
- [ ] 사람 작성
- [ ] AI 보조 (사람 주도 · AI 일부)
- [ ] **AI 주도** (AI 작성 · 사람 검토) — 리뷰어는 검토 강도를 높이고 `ai-assisted` 라벨 부여

## 리스크 / 롤백
<!-- 되돌리기 어려운 변경(스키마·계약 변경, 전역 설정, 마이그레이션)이 있으면 적기. 없으면 "없음". -->

## 관련
<!-- 이슈·문서 링크. -->

<!-- 리뷰 가능하게 PR은 ~500줄 이하 권장, 초과 시 분할. 결제·인증·보안 경계 변경은 사람 승인 필수. -->
