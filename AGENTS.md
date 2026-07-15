# Riido Client v2 Agent Instructions

Updated: 2026-07-14

이 문서는 이 저장소에서 작업하는 AI와 개발자가 항상 적용해야 하는 데이터·상태 소유권 기준입니다.
세부 구조와 배치 기준은 [프론트엔드 아키텍처](docs/architecture/frontend-architecture.md)를 따릅니다.

## 아키텍처 기준

- 상위 경계는 Bounded Context 기준의 `domains/<context>`로 나눕니다.
- Context 내부 유스케이스는 읽기 `queries/<use-case>`, 변경 `commands/<use-case>`로 나눕니다.
- `app/router.tsx`(TanStack Router)는 얇은 URL Adapter, `pages`는 화면 조합, `workflows`는 복수 Context를 가로지르는 로직 조합입니다.
- widget은 "데이터를 소유한 조합 UI로 둘 이상의 Page가 재사용하는 것" — 단일 Context 조합은 `domains/<context>/widgets/`, 복수 Context 조합은 최상위 `widgets/`. 두 번째 사용처가 생길 때만 승격합니다.
- Context 밖에서는 해당 Context의 `index.ts` Public API만 import합니다.
- 범용 UI는 `shared/ui`, Context 공용 표현 UI는 `domains/<context>/ui`에 둡니다.
- mapper, model, policy, test 폴더는 필요할 때만 만들고 빈 구조를 미리 만들지 않습니다.
- 변경 후 `pnpm architecture:check`로 의존성 경계를 확인합니다.
- 서버 cache, URL state, 전역 UI state, persistence, Workspace 전환이나 로그아웃 상태를 추가·변경·리뷰할 때는
  `$enforce-frontend-state-boundaries`를 사용해 현재 폴더 구조와 무관한 상태 소유권 규칙을 적용합니다.

## 기본 역할

```text
Router(TanStack) = URL과 화면 흐름
React Query  = 서버 데이터
Zustand      = 멀리 떨어진 UI 상태
React state  = 가까운 UI 상태
localStorage = 재접속 후에도 남겨야 하는 값의 영속 스냅샷
```

## 서버 데이터 흐름

```text
GraphQL 또는 REST response
-> API / Query mapper
-> 프론트 모델
-> React Query cache
-> 화면 컴포넌트
```

### GraphQL

- 서버에 현재 화면과 동작에 필요한 행과 필드만 요청합니다.
- 화면이나 기능 단위 operation을 우선합니다.
- 생성된 GraphQL 타입은 API 계약이며 프론트 도메인 모델로 직접 간주하지 않습니다.

### API / Query mapper

- GraphQL·REST 원본 response를 화면과 프론트 로직에 맞는 모델로 변환합니다.
- UI 컴포넌트와 Zustand store가 서버 원본 response를 직접 사용하지 않게 합니다.
- 서버 필드명, nullable 처리, 날짜 변환, enum 해석과 화면용 파생 값의 경계를 mapper에서 명확히 합니다.

### React Query

- mapper가 반환한 프론트 모델을 서버 상태의 단일 원천으로 관리합니다.
- 로딩, 오류, 재요청, 캐시, invalidation, optimistic update를 담당합니다.
- 같은 서버 데이터를 Router loader, Zustand, React state에 별도 복제하지 않습니다.
- query key, query function, mapper는 해당 도메인 query와 가까운 위치에 둡니다.
- Context마다 `query-keys.ts`의 key factory를 사용하고 component나 Slice에 배열 literal key를 만들지 않습니다.
- Key는 `context -> workspace -> collection/detail -> params/id` 순서로 좁혀 prefix invalidation이 가능해야 합니다.
- Workspace에 속한 서버 데이터 key에는 `workspaceId`를 반드시 포함합니다.
- filter, sort, pagination은 key에 모두 포함하고 trim, 기본값, 정렬 순서를 정규화한 뒤 API 요청에도 같은 값을 사용합니다.
- Command 성공 시 변경된 detail과 영향을 받는 collection prefix를 명시적으로 invalidate 또는 update합니다.
- 서로 다른 Workspace cache를 한 번에 invalidate하려면 제품 요구가 코드에 명시된 경우에만 `context.all` key를 사용합니다.

## 국제화(i18n)

- 분기·필터·권한 판단은 stable code(camelCase, 예: `inProgress`)로, 화면 문구는
  `t()` 또는 `~/shared/i18n`의 label resolver로만 그립니다. 하드코딩 문구 금지.
- 서버 `message`는 계약이 아닙니다 — 기능 분기는 `code`로 합니다.
- namespace는 Bounded Context 단위(`common` · `work` …)이며 `common` 남용을 금지합니다.
- 새 Context의 namespace 배선은 `providers/i18n.ts`에만 추가합니다 (shared는 도메인 라벨을 모릅니다).
- 사용자 생성 콘텐츠(직접 지은 이름 등)는 번역하지 않고 원문을 보존합니다.

## 화면과 UI 상태

### Router (TanStack Router)

- URL, route params, search params, 중첩 화면, 화면 이동을 담당합니다.
- 이 앱은 Vite SPA이며 런타임 SSR을 사용하지 않습니다.
- search params는 라우트 정의의 `validateSearch`로 스키마 검증합니다 — 화면 코드에서 수동 파싱하지 않습니다.
- 서버 데이터 cache를 별도로 소유하지 않습니다.
- 공유하거나 다시 열 수 있어야 하는 필터, 탭, 정렬, 선택 상태는 우선 URL search params로 표현합니다.
- 서버 데이터는 React Query가 가져오며 `app/router.tsx`는 URL과 Page 선택에 집중합니다.

### Zustand

- 서로 멀리 떨어진 여러 컴포넌트가 함께 읽고 변경해야 하는 UI 상태만 관리합니다.
- 서버 response, React Query cache, URL state를 Zustand에 복제하지 않습니다.
- 가까운 컴포넌트 사이의 상태 공유에는 공통 부모의 React state와 props를 먼저 사용합니다.
- Store는 `localStorage`와 `shared/persistence`를 직접 import하지 않는 순수한 런타임 상태로 유지합니다.
- 새로고침 후 사라져도 되는 선택, 임시 패널 상태에는 persistence를 붙이지 않습니다.
- State와 Action type을 분리하고 Action은 `set*`, `toggle*`, `clear*`, `reset*`처럼 의도를 드러냅니다.
- 컴포넌트는 Store hook에 selector를 반드시 전달하며 Store 전체를 구독하지 않습니다.
- 반복되는 selector는 `*Selectors` 객체로 export하고 한 번에 필요한 최소 값만 선택합니다.
- `.getState()`는 React render가 아닌 Provider, Workflow, reset 같은 명시적 orchestration 경계에서만 사용합니다.
- 사용자 또는 Workspace가 바뀔 수 있는 상태에는 기본값으로 되돌리는 reset Action을 둡니다.

### React state

- 입력 중인 값, 열림/닫힘, hover, 임시 선택처럼 컴포넌트 또는 가까운 하위 트리에서만 쓰는 일시 상태를 관리합니다.
- 여러 화면에서 공유하거나 재접속 후 복원해야 한다는 이유만으로 local state를 전역화하지 않습니다.

### localStorage

- 새로고침하거나 다시 접속해도 유지해야 하는 값만 보관합니다.
- localStorage 자체를 반응형 상태 관리 도구로 사용하지 않습니다.
- `shared/persistence`의 독립 Adapter에서만 읽기, 쓰기, 검증을 수행합니다.
- persistence Adapter는 Zustand store를 import하지 않습니다.
- 저장 항목은 allowlist, version, 기본값, migration 또는 폐기 정책을 명시합니다.
- 서버 원본 데이터와 보안에 민감한 값은 저장하지 않습니다.
- 사용자·Workspace별 값은 `riido:v2:user:<userId>:workspace:<workspaceId>:<resource>` namespace를 사용합니다.
- scope에는 email이나 이름이 아니라 서버가 발급한 opaque ID만 사용하며 scope가 없으면 저장하지 않습니다.
- version을 올릴 때 이전 값이 안전하고 명확하게 변환되면 migrate하고, 그렇지 않으면 해당 key를 폐기합니다.
- 로그아웃 시 React Query cache, Zustand 상태, 활성 사용자·Workspace scope의 persistence를 함께 초기화합니다.

### Zustand와 localStorage 동기화

```text
컴포넌트
  <-> Zustand store                 런타임의 단일 상태 원천
        <-> providers/*-sync        mapping과 동기화 경계
              <-> localStorage     versioned persistence snapshot
```

- Zustand와 localStorage가 서로를 직접 알지 않게 하고 `providers/*-sync.tsx`에서만 조합합니다.
- 앱 시작 시 Adapter가 유효한 저장값을 Zustand에 복원하고, 이후 허용된 필드 변경만 저장합니다.
- 다른 탭의 `storage` event는 Sync Adapter가 Zustand에 반영합니다.
- 저장 실패, 잘못된 JSON, 지원하지 않는 version은 UI를 중단시키지 않고 기본값으로 폐기합니다.
- Workspace 전환 시 이전 Store 값을 먼저 reset한 뒤 새 scope의 snapshot만 복원합니다.
- browser API(`window`, `localStorage`)는 module scope가 아닌 Effect 또는 명시적 guard 안에서만 접근합니다.

## 상태 위치 결정 순서

새 상태를 추가하기 전에 아래 순서로 판단합니다.

1. 서버가 원본인가? `GraphQL/REST -> mapper -> React Query`를 사용합니다.
2. URL로 공유하거나 다시 열어야 하는가? Router params 또는 search params를 사용합니다.
3. 한 컴포넌트나 가까운 트리에서만 쓰는가? React state를 사용합니다.
4. 멀리 떨어진 여러 UI 영역이 공유하는가? Zustand를 검토합니다.
5. 재접속 후에도 남아야 하는가? 위 상태의 persistence로 localStorage를 제한적으로 추가합니다.

하나의 상태에 원천이 둘 이상 생기면 구현 전에 소유권을 다시 정합니다.

## 최소 상태관리 테스트

- Query key: Workspace 격리, parameter 정규화, collection/detail prefix를 확인합니다.
- Command: 변경된 detail과 관련 collection만 invalidate/update되는지 확인합니다.
- Zustand: Action의 상태 전이와 reset을 확인합니다.
- Persistence: round trip, runtime validation, version migration/폐기, 사용자·Workspace 격리를 확인합니다.
- 로그아웃/reset: Query cache, Zustand, 활성 persistence scope가 함께 제거되는지 확인합니다.

`pnpm architecture:check`는 inline query key, selector 없는 Store 전체 구독,
`ui-state`와 `persistence`의 직접 import를 실패시킵니다.

## 네이밍

- 대원칙은 **검색 가능성(grep-ability)**: 축약어·동적 문자열 조합 키·매직 문자열 금지.
  문자열 리터럴이 두 곳 이상 쓰이면 상수/팩토리로 중앙화합니다 (라우트·이벤트명·error code·i18n key).
- 심볼: 컴포넌트 `PascalCase` · 훅 `useCamelCase` · 타입 `PascalCase`(`I` 접두어 금지) ·
  boolean `is`/`has`/`can`/`should` · 핸들러 내부 `handleX`/prop `onX` ·
  비동기 `fetchX`·`createX`·`updateX`.
- stable code(enum·status·role·error)는 **camelCase**(`inProgress`) — 값이 한국어·표시 문구가 되면 안 됩니다.
- 복합 조건식에는 이름을 붙입니다: `const canEditWork = isEditor && hasProAccess && isActive;`
  익명 복합 조건은 AI가 매번 다르게 재작성합니다.
- i18n key는 `namespace:영역.요소` 형태의 안정 key (`work:status.inProgress`) — 문장을 key로 쓰지 않습니다.

## 주석

- 주석은 **"왜"만** 남깁니다. 코드를 반복하는 주석·주인/이슈 없는 죽은 TODO 금지.
- 제약·우회 사유·이슈 번호를 남깁니다. AI는 주석을 사실로 신뢰하므로 **낡은 주석은 해가 됩니다** —
  코드를 바꿀 때 관련 주석이 여전히 참인지 함께 검증하고, 아니면 고치거나 지웁니다.
- Public API(barrel export)에는 JSDoc, 특히 **"하지 말 것"(anti-usage)** 을 명시합니다.

## 커밋

- **Conventional Commits**: `type(scope): 요약` — 본문에 "왜", 푸터에 이슈 번호. 한국어 요약 허용.
- 커밋 author는 반드시 사람의 git identity여야 하며, AI co-author/트레일러를 넣지 않습니다.
- PR은 ~500줄 이하 권장, 초과 시 분할합니다.

## 맥락 확인 순서

1. 저장소의 목적과 실행법은 [README](README.md)에서 확인합니다.
2. 제품 용어와 미해결 경계는 [CONTEXT](CONTEXT.md)에서 출발해 Riido OS의 canonical source로 확인합니다.
3. 코드 배치와 의존성 방향은 [프론트엔드 아키텍처](docs/architecture/frontend-architecture.md)에서 확인합니다.
4. 작업별 문제, 범위, 완료 조건은 관련 Issue, spec 또는 Riido OS cycle을 원천으로 사용합니다.

상위 원천이 충돌하면 구현으로 추측하지 않고 충돌을 먼저 드러냅니다.

## 작업 크기별 진행 방식

| 작업                                        | 기본 진행                                                         |
| ------------------------------------------- | ----------------------------------------------------------------- |
| 문구·스타일·명확한 작은 수정                | 바로 수정하고 관련 검증을 수행합니다.                             |
| 한 Slice 내의 기능                          | 문제, 범위, 완료 조건과 검증 방법을 정한 뒤 구현합니다.           |
| 여러 Route·API·상태·Context를 건드리는 기능 | `$feature-delivery`로 작업 계약과 vertical slice를 먼저 정합니다. |
| 인증·권한·협업·데이터 소유권 변경           | 대안과 trade-off를 검토하고 필요하면 ADR을 남깁니다.              |

간단한 작업에 spec·ADR·skill 호출을 기계적으로 추가하지 않습니다.

## 검증 기준

- 구현 중에는 바뀐 경계와 가까운 단일 테스트, `pnpm architecture:check`, `pnpm lint`, `pnpm typecheck`를 우선 실행합니다.
- mapper, policy, 권한, 상태 전이, persistence, optimistic update는 성공과 실패 경로를 테스트합니다.
- 코드 작업을 완료하기 전에 `pnpm check`를 실행합니다.
- Critical flow가 생기면 Playwright E2E를 추가하고 해당 흐름을 변경할 때 함께 실행합니다.
- 검증을 실행하지 못하면 그 이유와 남은 위험을 명시합니다.

## Review

작업을 두 축으로 나눠 확인합니다.

1. Spec: 원래 문제, 범위, 완료 조건을 충족했는지 확인합니다.
2. Code: 아키텍처, 상태 소유권, 오류 처리, 테스트, 보안 경계를 지켰는지 확인합니다.

## 기록 위치

| 남길 내용                                           | 위치                              |
| --------------------------------------------------- | --------------------------------- |
| 단일 구현 상세와 검증 결과                          | Commit, PR 또는 작업 결과         |
| 이번 기능의 문제·범위·완료 조건                     | Issue, spec 또는 Riido OS cycle   |
| 되돌리기 어렵고 맥락 없이 이해하기 어려운 trade-off | `docs/adr/`                       |
| 이 저장소의 반복 기준                               | `AGENTS.md` 또는 repo-local skill |
| 다른 repo와 회사 전체에 적용할 학습                 | Riido OS                          |

같은 내용을 여러 위치에 복제하지 않고 canonical source와 링크를 남깁니다.

## 작업 완료 조건

- 정의한 완료 조건을 충족합니다.
- 필요한 검증을 실행하고 결과를 남깁니다.
- 남은 위험과 미해결 질문을 명시합니다.
- 기존 기준이 바뀌었을 때만 관련 문서나 skill을 업데이트합니다.
