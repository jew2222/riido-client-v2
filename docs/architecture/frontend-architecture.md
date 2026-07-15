# Riido Client v2 프론트엔드 아키텍처

Updated: 2026-07-14
Status: Adopted

## 결정

Riido Client v2는 **Domain Module + Query/Command 기반 Vertical Slice**를 사용한다.
상위 경계는 DDD의 Bounded Context로 나누고, 각 Context 안에서는 화면이 아니라
사용자 유스케이스를 기준으로 Slice를 나눈다. 이는 별도의 Read/Write 데이터베이스를
운영하는 백엔드 CQRS가 아니라 프론트엔드 코드의 책임과 변경 이유를 구분하는 방식이다.

```text
URL 요청
  -> router: URL · params · search 검증 (app/router.tsx, TanStack Router)
  -> pages: 화면 조합
  -> domains/<context>: 도메인 Public API
       -> queries/<use-case>: 읽기
       -> commands/<use-case>: 변경
  -> shared: 기술 기반과 범용 UI
```

## 선택 이유

- Riido의 Project, Goal, Task, Workspace 같은 업무 개념을 UI 프레임워크보다 오래가는
  경계로 유지할 수 있다.
- 같은 기능의 GraphQL operation, mapper, React Query 설정, 상태별 UI가 한 Slice에서
  함께 변경되므로 탐색과 삭제가 쉽다.
- Query와 Command를 분리하면 서버 데이터의 읽기와 변경, optimistic update,
  invalidation 책임이 섞이지 않는다.
- Route를 얇게 유지해 Router(TanStack Router)의 URL 책임과 제품 로직을 분리할 수 있다.
- 처음부터 Clean Architecture의 Port/Adapter를 모든 기능에 강제하지 않아 초기 파일 수와
  추상화 비용을 낮춘다. 복잡한 규칙이 생긴 Slice만 Value Object, Policy, Mapper로 승격한다.

## 검토한 대안

| 대안                         | 강점                                                | Riido v2에서의 한계                                                                | 판단                                          |
| ---------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------- |
| Route-first co-location      | 시작이 빠르고 React Router와 자연스럽다             | 도메인 규칙과 API 로직이 화면별로 흩어지기 쉽다                                    | 작은 화면에만 제한적으로 사용                 |
| Feature-Sliced Design        | Layer와 Public API 규칙이 명확하고 UI 조합에 강하다 | Entity와 Bounded Context의 경계가 다르고 `features`가 큰 잡동사니 폴더가 되기 쉽다 | 규칙은 참고하되 전체 taxonomy는 채택하지 않음 |
| Hexagonal/Clean Architecture | 테스트와 인프라 교체, 복잡한 도메인 격리에 강하다   | 단순한 프론트 유스케이스까지 Port/Repository를 만들면 보일러플레이트가 크다        | 복잡한 Slice에 선택적으로 적용                |
| Bounded-context monorepo     | 팀·앱 단위 경계를 물리적으로 강제한다               | 단일 앱과 초기 팀 규모에서 빌드·패키지 운영 비용이 앞선다                          | 복수 앱·팀이 실제로 생긴 뒤 검토              |

## 결정을 만든 판단

1. 최상위 분류는 기술 레이어가 아니라 Bounded Context여야 한다.
2. Vertical Slice의 최소 단위는 컴포넌트나 API operation이 아니라 하나의 사용자 목적이다.
3. `query`의 대칭 개념은 `feature`가 아니라 `command`다. `feature`는 Query와 Command를
   모두 포함할 수 있는 더 넓은 제품 개념이므로 같은 레벨에 두지 않는다.
4. 범용 UI, Context 공용 UI, Slice 전용 UI를 서로 다른 위치에 둔다.
5. Page는 여러 Slice를 조합하고 Route는 Page를 선택한다.
6. Context 사이 접근은 `index.ts` Public API로 제한하고, 여러 Context를 가로지르는 흐름은
   `workflows/`에서 조합한다.
7. 생성된 GraphQL 타입은 API 계약이다. UI 모델로 직접 사용하지 않고 mapper를 의미적
   경계로 둔다.
8. 서버 상태는 React Query, 공유 가능한 화면 상태는 URL, 가까운 UI 상태는 React state,
   멀리 떨어진 UI 상태만 Zustand가 소유한다.
9. Zustand는 반응형 런타임 상태, localStorage는 영속 스냅샷으로 물리적으로 분리하고,
   둘의 mapping과 동기화는 Provider의 Sync Adapter에서만 수행한다.
10. 초기 제품에는 런타임 SSR의 운영 복잡도보다 SPA의 단순성이 더 중요하므로 `ssr: false`를
    사용한다. 서버 데이터 소유권은 React Query로 통일한다.

## Query 흐름

```text
Page
  -> Query Slice의 queryOptions/useQuery
  -> GraphQL Query
  -> generated response type
  -> mapper
  -> frontend Read Model
  -> React Query cache
  -> Query 전용 View
```

Query Slice는 서버 상태를 읽는 유스케이스다. Query key, operation, mapper, read model과
loading/error/empty 표현을 같은 Slice에 둔다. 필터·검색·정렬처럼 읽기 결과를 바꾸는
동작도 Query에 속한다.

## Command 흐름

```text
사용자 입력
  -> Command 전용 Form/Button
  -> 입력 검증과 Domain Policy
  -> useMutation / GraphQL Mutation
  -> optimistic update 또는 pending UI
  -> 성공: 관련 Query invalidate/update
  -> 실패: rollback과 오류 표현
```

Command Slice는 제품의 원본 상태를 바꾸는 유스케이스다. 생성, 수정, 삭제, 상태 전환,
권한 변경이 해당한다. 단순한 모달 열기처럼 서버 원본을 바꾸지 않는 UI 동작은 Command로
분류하지 않는다.

## 최종 폴더 구조

```text
app/
├── main.tsx                        # 진입점 — i18n·css·router 배선
├── router.tsx                      # 얇은 URL Adapter (TanStack Router, 코드 기반)
├── pages/                          # 화면 Layout과 Slice 조합
├── widgets/                        # 복수 Context를 조합하는 재사용 UI 블록
├── providers/                      # 앱 전역 Provider 조합
│   ├── i18n.ts                     # locale namespace 조합 배선
│   └── *-sync.tsx                  # UI state와 persistence 조합 경계
├── domains/
│   └── work-management/            # Bounded Context
│       ├── queries/
│       │   ├── query-keys.ts       # Context query/mutation key factory
│       │   └── work-list/          # Query Vertical Slice
│       │       ├── query.ts
│       │       ├── work-list-view.tsx
│       │       └── index.ts
│       ├── commands/
│       │   └── change-work-status/ # Command Vertical Slice
│       │       ├── mutation.ts
│       │       ├── change-work-status-button.tsx
│       │       └── index.ts
│       ├── model/                  # 둘 이상의 Slice가 공유하는 규칙만
│       ├── ui/                     # Context 공용 표현 컴포넌트만 (fetch 없음)
│       ├── widgets/                # 자기 Context의 Query+Command 조합 블록
│       ├── ui-state/               # Context의 공유 UI 상태(Zustand)
│       └── index.ts                # Context Public API
├── workflows/                      # 둘 이상의 Context를 가로지르는 로직 흐름
├── locales/                        # {locale}/{namespace}.json — Context 단위 namespace
├── test/                           # Vitest 전역 setup + MSW
└── shared/
    ├── api/graphql/                # GraphQL client와 generated 기반
    ├── config/                     # 환경 분기 단일 지점(env.ts)
    ├── i18n/                       # 공통 상수 + stable code→label resolver
    ├── ui-state/                   # 앱 공용 UI 상태, persistence 의존 금지
    ├── persistence/                # versioned storage Adapter, Zustand 의존 금지
    ├── ui/                         # 비즈니스 지식이 없는 UI primitive
    └── lib/                        # 범용 함수
```

`model/`, `ui/`, mapper, policy, test 폴더는 필요할 때만 만든다. 빈 구조를 미리 만들지 않는다.
Query의 실용적인 시작은 `query.ts + view.tsx`, Command는 `mutation.ts + form/button.tsx`다.

## 사용 규칙

### Vertical Slice 구분

폴더 이름은 명사형 기술 요소가 아니라 사용자 목적을 나타낸다.

- 좋은 예: `work-list`, `work-detail`, `change-work-status`, `create-task`
- 나쁜 예: `hooks`, `components`, `graphql`, `utils`
- 하나의 변경 요청에서 operation, mapper, 상태 UI가 함께 바뀐다면 같은 Slice일 가능성이 높다.
- Slice가 서로 다른 권한, 실패 조건, 배포 이유를 가지면 분리한다.

### UI 배치

- `shared/ui`: Button, Dialog, Input처럼 비즈니스 용어를 모르는 primitive.
- `domains/<context>/ui`: WorkStatusBadge처럼 Context 용어를 알지만 fetching이나 mutation을
  수행하지 않는 표현 컴포넌트. 둘 이상의 Slice에서 실제 재사용될 때 승격한다.
- `queries/<slice>`: WorkListView처럼 읽기 유스케이스에만 필요한 UI.
- `commands/<slice>`: CreateTaskForm, ChangeWorkStatusButton처럼 변경을 시작하고 pending/error를
  표현하는 UI.
- `pages`: Query와 Command를 배치하고 Layout을 구성한다. 도메인 내부를 deep import하지 않는다.

### Route와 Page

Route는 URL params/search params, redirect, loader/action, meta와 Page 선택만 담당한다.
Page는 화면 Layout과 여러 Slice의 조합을 담당한다. 도메인 규칙이나 API 호출을 Route에
직접 넣지 않는다.

### 의존성 방향

```text
router -> pages -> widgets/workflows/domain Public API -> domain internals -> shared
```

- `shared`는 `domains`, `pages`, `routes`, `workflows`를 import하지 않는다.
- Page와 Workflow는 `~/domains/<context>`만 import한다.
- 다른 Context의 내부 경로를 deep import하지 않는다.
- 같은 Context의 Query와 Command는 기본적으로 Page에서 조합한다.
- 둘 이상의 Context를 조합할 때만 Workflow를 만든다.
- `pnpm architecture:check`가 핵심 import 경계를 검사한다.

### GraphQL과 상태

- `generated response -> mapper -> frontend model -> React Query -> UI` 순서를 유지한다.
- 단순한 Slice는 mapper를 `query.ts`/`mutation.ts` 안에서 시작하고 복잡해질 때 파일로 분리한다.
- 같은 서버 데이터를 Zustand, loader, React state에 복제하지 않는다.
- URL로 공유하거나 다시 열어야 하는 filter, tab, sort는 search params에 둔다.
- optimistic update와 invalidation은 해당 Command의 성공/실패 시나리오에 포함한다.

### React Query key factory

Query key 배열을 컴포넌트와 Slice마다 직접 만들지 않는다. Context의 `query-keys.ts`에서
상위 key를 확장하는 factory를 만들고, Workspace 경계부터 collection/detail로 좁힌다.

```text
workKeys.all
  └── workspace(workspaceId)
      ├── lists(workspaceId)
      │   └── list(workspaceId, normalizedFilters)
      └── details(workspaceId)
          └── detail(workspaceId, workId)
```

```ts
workKeys.all;
// ["work-management"]

workKeys.lists('workspace-1');
// ["work-management", "workspace", "workspace-1", "list"]

workKeys.list('workspace-1', { status: 'in-progress' });
// [...lists, { search: undefined, status: "in-progress",
//              assigneeId: undefined, sort: "updated-at-desc" }]

workKeys.detail('workspace-1', 'work-1');
// ["work-management", "workspace", "workspace-1", "detail", "work-1"]
```

- Workspace 소유 데이터는 `workspaceId` 없이 key를 만들지 않는다.
- API 결과를 바꾸는 filter, sort, pagination 값은 모두 key에 포함한다.
- 공백 문자열, 기본 sort처럼 의미가 같은 입력은 `normalizeWorkListFilters`로 같은 key와 API
  input으로 변환한다.
- Query는 `queryOptions` factory를 export해 `queryKey`와 `queryFn`의 input이 어긋나지 않게 한다.
- `pnpm architecture:check`는 Domain 안의 inline `queryKey: []`, `mutationKey: []`를 금지한다.

Command는 영향 범위를 factory prefix로 표현한다. 상태 변경 성공 시 모든 필터 조합의 목록은
`workKeys.lists(workspaceId)`로 invalidate하고, 변경된 상세만
`workKeys.detail(workspaceId, workId)`로 invalidate한다. 다른 Workspace와 변경되지 않은 상세는
건드리지 않는다. 실제 코드는 `change-work-status/mutation.ts`의
`invalidateAfterWorkStatusChange`를 기준으로 삼는다.

## 상태 소유권과 영속화

```text
GraphQL
  -> API / Query mapper
  -> frontend model
  -> React Query                    서버 상태의 단일 원천
  -> UI

React Router <-> URL state          공유·복원 가능한 화면 위치
React state  <-> 가까운 UI          한 컴포넌트 또는 가까운 트리
Zustand      <-> 공유 UI            멀리 떨어진 컴포넌트의 런타임 상태
                     |
                     v
              Sync Adapter          allowlist mapping과 양방향 동기화
                     |
                     v
              localStorage          versioned persistence snapshot
```

핵심은 Zustand와 localStorage를 같은 상태 저장소로 보지 않는 것이다. 컴포넌트는 Zustand만
구독하므로 런타임 UI의 단일 원천은 Zustand다. localStorage는 반응형 store가 아니며, 앱이
다시 시작될 때 복원할 최소 필드만 저장한다. 두 모듈은 서로 import하지 않고
`providers/*-sync.tsx`가 명시적으로 mapping한다.

| 상태                                 | 소유 위치                   | persistence                   |
| ------------------------------------ | --------------------------- | ----------------------------- |
| Work 목록·상세·권한                  | React Query                 | 금지. 서버가 원본             |
| 필터·정렬·탭                         | React Router search params  | URL 자체가 복원 수단          |
| 입력 중인 제목·Dialog 열림           | React state                 | 기본적으로 없음               |
| 여러 패널이 공유하는 선택·Bulk panel | Context `ui-state/` Zustand | 새로고침 후 불필요하므로 없음 |
| Sidebar 접힘·화면 밀도               | `shared/ui-state/` Zustand  | localStorage allowlist에 저장 |

### 순수한 Zustand 예시

`domains/work-management/ui-state/work-board-ui-store.ts`는 선택 목록과 Bulk panel 상태를
관리한다. 재접속 후 복원할 필요가 없으므로 localStorage에 연결하지 않는다.

```tsx
const selectedWorkIds = useWorkBoardUiStore(
  workBoardUiSelectors.selectedWorkIds,
);
const toggleWorkSelection = useWorkBoardUiStore(
  workBoardUiSelectors.toggleWorkSelection,
);
```

앱 공용 UI 설정은 `shared/ui-state/app-shell/app-shell-store.ts`에 있지만 이 Store 역시
localStorage를 직접 import하지 않는다.

- State type과 Action type을 분리한다.
- Action 이름은 `set*`, `toggle*`, `clear*`, `reset*`을 사용해 상태 전이를 드러낸다.
- Component는 항상 selector를 전달하고 `useSomeStore()`처럼 Store 전체를 구독하지 않는다.
- 같은 selector가 반복되면 `workBoardUiSelectors`처럼 Store 옆에서 export한다.
- 여러 값을 객체로 선택해야 할 때만 Zustand의 shallow 비교를 검토한다.
- `.getState()`는 Provider, Workflow, logout/reset 같은 React 외부 orchestration에서만 사용한다.
- Workspace 전환·로그아웃 대상 Store는 반드시 reset Action을 제공한다.

### localStorage Adapter 예시

`shared/persistence/app-shell-preferences-storage.ts`는 저장 DTO와 다음 정책만 안다.

- key: `riido:v2:user:<userId>:workspace:<workspaceId>:app-shell-preferences`
- allowlist: `sidebarCollapsed`, `density`
- current version: `2`
- version 1: runtime validation 후 version 2 envelope로 migrate
- read 시 runtime validation
- 깨진 JSON·지원하지 않는 version은 폐기
- quota·browser policy 오류가 UI 상태를 중단시키지 않도록 처리

`providers/app-shell-preferences-sync.tsx`가 앱 시작 시 저장값을 Store에 복원하고, Store의
허용 필드가 바뀔 때만 저장한다. 다른 탭에서 발생한 `storage` event도 이 Adapter가 Store로
전달한다. `pnpm architecture:check`는 `shared/ui-state`와 `shared/persistence` 사이의 직접
import를 실패시킨다.

`AppShellPreferencesSync`는 `userId`, `workspaceId`가 모두 있는
`WorkspacePersistenceScope`를 받아야만 mount한다. 아직 인증 Context가 연결되지 않은 root에서는
가짜 scope나 공용 bucket을 사용하지 않고 persistence를 비활성화한다. 인증 기능이 연결되면
검증된 현재 사용자와 Workspace ID를 `AppProviders`에 전달한다. email, Workspace 이름 같은
개인정보나 변경 가능한 표시 값은 key에 넣지 않는다.

Workspace가 바뀌면 Sync Adapter는 먼저 Zustand를 기본값으로 reset한 뒤 새 scope의 snapshot만
복원한다. `providers/workspace-ui-state-reset.tsx`는 Work Board처럼 persistence가 없는
Workspace UI 상태도 전환 시 함께 reset한다. 로그아웃 시 `providers/reset-client-state.ts`의
`resetClientState`로 다음 세 가지를 함께 제거한다.

1. React Query query/mutation cache
2. 공유 Zustand UI state
3. 로그아웃하는 사용자·Workspace scope의 localStorage snapshot

### 최소 테스트 계약

| 대상               | 반드시 확인할 내용                                         |
| ------------------ | ---------------------------------------------------------- |
| Query key          | Workspace 격리, parameter 정규화, collection/detail prefix |
| Command cache 처리 | 관련 목록 전체와 변경된 상세만 invalidation/update         |
| Zustand            | Action 상태 전이, selector 결과, reset                     |
| localStorage       | round trip, malformed 폐기, migration, scope 격리          |
| 세션 reset         | React Query, Zustand, 활성 persistence scope 동시 초기화   |

### SPA 운영 규칙

- Vite SPA로 빌드한다(런타임 SSR 없음). 빌드 결과는 `dist`의 정적 자산이며 배포 서버는
  모든 앱 경로를 `index.html`로 fallback해야 한다.
- `window`, `localStorage` 같은 browser API는 module scope나 최초 render에서 직접
  접근하지 않고 Effect 또는 명시적 guard 안에서 쓴다 (테스트·프리렌더 안전성).
- Route의 서버 데이터 cache를 만들지 않고 GraphQL/REST 요청은 mapper를 거쳐 React Query가
  소유한다.

## 적용 상태와 다음 단계

현재 저장소에는 얇은 Home Route와 Home Page, React Query Provider, GraphQL client factory,
공용 UI 경로, `work-management`의 계층형 key factory, parameter 정규화, `work-list` Query,
`change-work-status` Command invalidation, selector 기반 Zustand Store, Workspace scope persistence,
version migration, 세션 reset과 자동 경계 검사가 적용돼 있다. 실제 GraphQL schema가 연결되면
예제의 주입형 fetch/mutation 함수를 operation + mapper로 교체하고 다음 순서로 첫 기능을 완성한다.

1. `work-list` Query를 실제 API에 연결한다.
2. `work-detail` Query를 추가한다.
3. `change-work-status` Command에 필요한 경우 optimistic update와 rollback을 추가한다.
4. 두 번째 Bounded Context가 생길 때 Public API와 Workflow 경계를 다시 검증한다.

## 팀 baseline 추가 결정 (2026-07-15)

두 POC(riido-client-v2 · riido-2.0-poc) 비교 후 이 저장소 구조를 baseline으로 확정하며
합의한 추가 규칙이다. 결정 배경은 [ADR 0002](../adr/0002-team-baseline-additions.md) 참고.

### Router — TanStack Router

type-safe route와 search params(`validateSearch`) 강도를 이유로 TanStack Router(코드 기반)를
사용한다. `app/router.tsx`가 기존 routes 레이어의 역할(얇은 URL Adapter)을 그대로 담당한다.
필터·탭·정렬을 URL이 소유하는 규칙이 많은 제품 특성상, search params 스키마 검증을
라우트 정의에 붙여 수동 정규화 코드를 줄인다.

### Widget — 데이터를 소유한 조합 블록

기존 UI 배치 4분류(shared/ui · context ui · slice UI · pages)에 한 칸을 추가한다.

> **widget = 데이터를 소유(fetch 가능)한 조합 UI로, 둘 이상의 Page가 재사용하는 것.**

- 위치는 두 칸: 단일 Context 조합은 `domains/<context>/widgets/`,
  복수 Context 조합은 최상위 `widgets/`. 폴더 위치가 "어느 도메인까지 아는가"를 드러낸다.
- **선제 생성 금지**: 처음엔 Page에서 조합하고, 두 번째 Page가 같은 조합을 필요로 하는
  순간에만 widget으로 승격한다 ("빈 구조를 미리 만들지 않는다"와 동일 원칙).
- 최상위 widget은 각 Context의 `index.ts` Public API로만 접근한다.
  Context 내부 widget은 자기 Context만 조합한다. (`pnpm architecture:check`가 강제)

### 수정 폼(읽기+쓰기 화면) 규칙

- 초기값은 Query가 소유한다 (`queries/<use-case>` → defaultValues로 전달).
- 폼 UI·입력 검증·제출·pending/실패 표현은 Command가 소유한다 (`commands/<use-case>`).
- 타이핑 중인 값은 React state다 — 제출 전까지 서버 원본이 바뀌지 않으므로
  Query도 Command도 아니다.
- Query와 Command의 조합은 Page가 담당한다.

### Read model 승격 기준

Vertical Slice는 응집을 위해 중복을 허용하지만, 같은 read model·mapper가
**둘 이상의 Slice에서 반복되면** Context의 `model/`로 승격한다.
(Command 규칙 중복 시 Policy 승격 기준과 대칭.)

### stable code 표기

enum·status·role·error 등 stable code는 **camelCase**로 통일한다
(예: `inProgress`, ~~`in-progress`~~). i18n key(`status.inProgress`)와 1:1 매핑되며,
값 자체가 한국어·표시 문구가 되면 안 된다. 서버 계약 확정 시 같은 표기로 정렬한다.

### i18n 경계

- 분기·필터·권한 판단은 stable code로, 화면 문구는 `t()`/label resolver로만 그린다.
  서버 `message`는 계약이 아니다 — 기능 분기는 `code`로 한다.
- namespace는 Bounded Context 단위(`common` · `work` …), `common` 남용 금지.
- namespace(JSON) 조합 배선은 `providers/i18n.ts`가 소유한다 — shared는 도메인
  라벨을 알 수 없다 (architecture:check가 강제).
- 사용자 생성 콘텐츠(직접 지은 이름 등)는 번역하지 않고 원문을 보존한다.

### Bounded Context 후보 (잠정)

5~~6개 Context를 예상하며, **경계와 이름은 서버 유비쿼터스 언어와 정렬 후 확정한다**
(예: 인증 영역은 서버가 Authentication/Authorization 용어를 쓸 가능성이 있어 미정).
2~~3개로 시작해 workflow(교차 조합)가 반복되는 쌍은 합치고, 비대해진 Context는 쪼갠다.
두 번째 Context가 생길 때 Public API와 Workflow 경계를 재검증한다는 기존 원칙을 유지한다.

## 참고 자료

- [Eric Evans, Domain-Driven Design Reference](https://www.domainlanguage.com/ddd/reference/)
- [Martin Fowler, Bounded Context](https://www.martinfowler.com/bliki/BoundedContext.html)
- [Jimmy Bogard, Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/)
- [Feature-Sliced Design: Layers](https://feature-sliced.design/docs/reference/layers)
- [Feature-Sliced Design: Slices and Segments](https://feature-sliced.design/docs/reference/slices-segments)
- [Alistair Cockburn, Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture)
- [Robert C. Martin, Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [TanStack Router](https://tanstack.com/router/latest)
- [TanStack Router, Type Safety](https://tanstack.com/router/latest/docs/framework/react/guide/type-safety)
- [TanStack Router, Search Params](https://tanstack.com/router/latest/docs/framework/react/guide/search-params)
- [TanStack Query, Query Options](https://tanstack.com/query/latest/docs/framework/react/guides/query-options)
- [TanStack Query, Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [TanStack Query, Query Invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation)
- [TanStack Query, Invalidations from Mutations](https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations)
- [Zustand, create](https://zustand.docs.pmnd.rs/apis/create)
- [Zustand, Prevent rerenders with useShallow](https://zustand.docs.pmnd.rs/guides/prevent-rerenders-with-use-shallow)
- [Zustand, Persist Middleware](https://zustand.docs.pmnd.rs/middlewares/persist)
- [MDN, Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)
- [MDN, storage event](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event)
- [GraphQL Code Generator, Client Preset](https://the-guild.dev/graphql/codegen/plugins/presets/preset-client)
- [Nx, Enforce Module Boundaries](https://nx.dev/docs/features/enforce-module-boundaries)
