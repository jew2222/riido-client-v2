---
name: feature-delivery
description: Deliver non-trivial Riido Client v2 features from scope definition through implementation, verification, review, and selective knowledge capture. Use when a change spans multiple routes, API operations, state owners, slices, or bounded contexts; changes authentication, authorization, collaboration, persistence, or data ownership; or otherwise needs explicit completion criteria before implementation.
---

# Feature Delivery

작고 명확한 수정은 이 skill을 사용하지 말고 `AGENTS.md`의 기본 검증만 적용한다.

## 1. 맥락을 확인한다

1. `README.md`, `AGENTS.md`, `CONTEXT.md`를 읽는다.
2. 관련 Issue, spec, Riido OS cycle, API contract를 찾는다.
3. 현재 코드와 문서가 충돌하면 사실, 가정, 미해결 질문으로 분리한다.

완료 조건: 구현 전에 해결해야 할 모호함과 source of truth가 드러나 있다.

## 2. 작업 계약을 정한다

다음을 짧게 정의한다.

- 풀 문제와 중요한 이유
- 범위와 제외 범위
- 사용자가 관찰할 수 있는 완료 조건
- 건드리는 Route, API, server state, URL state, UI state, persistence, 권한 경계
- 검증 방법과 남을 산출물

완료 조건: 구현 성공 여부를 예/아니오로 판단할 수 있다.

## 3. Vertical slice로 구현한다

1. 사용자에게 의미 있는 가장 작은 end-to-end slice를 정한다.
2. `docs/architecture/frontend-architecture.md`의 배치와 Public API 규칙을 따른다.
3. mapper, policy, 권한, 상태 전이, persistence, optimistic update와 rollback은 성공·실패 경로를 먼저 테스트한다.
4. 구현 중에 바뀐 경계와 가까운 테스트, `pnpm architecture:check`, `pnpm typecheck`를 반복한다.

완료 조건: 작업 계약의 완료 조건을 충족하는 실행 가능한 slice가 있다.

## 4. 두 축으로 review한다

1. Spec review로 문제, 범위, 완료 조건을 충족했는지 확인한다.
2. Code review로 architecture, state ownership, failure handling, tests, security boundary를 확인한다.
3. 모든 코드 변경이 끝나면 `pnpm check`를 실행한다.
4. 미실행 검증, 남은 위험, 미해결 질문을 남긴다.

완료 조건: 기능 충족과 코드 품질을 독립적으로 확인했고 검증 결과가 있다.

## 5. 필요한 학습만 승격한다

`AGENTS.md`의 기록 위치 기준을 따른다. 단일 구현 상세를 기준 문서로 승격하지 않는다. 되돌리기 어렵고
의외이며 실제 trade-off가 있었던 결정만 ADR로 남긴다. 반복되는 마찰만 repo-local skill이나
Riido OS workflow로 승격한다.

완료 조건: 남긴 내용의 canonical source가 하나이며 작업 결과에서 링크될 수 있다.
