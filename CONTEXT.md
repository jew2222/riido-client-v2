# Riido Client v2 Context

Updated: 2026-07-14
Status: Active

## 역할

이 문서는 Riido Client v2에서 팀원과 Agent가 같은 용어로 판단하기 위한 entry point입니다.
회사·제품 공통 정의는 Riido OS를 canonical source로 사용하고 이 저장소에 복제하지
않습니다.

## Canonical sources

- 제품 용어: `../riido-os/ssot/product/context/glossary.md`
- Riido 방향성: `../riido-os/ssot/company/context/riido-direction.md`
- Frontend 현행 구조: `../riido-os/ssot/engineering/published/riido-frontend-architecture.md`
- Client v2 코드 구조: `docs/architecture/frontend-architecture.md`
- 상시 구현 기준: `AGENTS.md`

위 원천과 구현이 충돌하면 현재 코드를 임의로 정답으로 승격하지 않고 충돌을 미해결
질문으로 드러냅니다.

## Client v2 공유 언어

### 작업

Riido의 제품 용어 `작업`은 넓은 의미의 실행 영역과 좁은 의미의 `작업(Task)`으로 쓰일 수
있습니다. 계층과 API model이 중요한 코드에서는 `작업(Task)` 또는 더 구체적인 용어를
사용합니다.

### API contract

GraphQL·REST의 operation, schema, generated type입니다. 서버와의 계약이지 화면이 직접 사용할
프론트 모델이 아닙니다.

### 프론트 모델

API contract를 mapper로 변환해 화면과 프론트 로직이 사용하는 model입니다. nullable, enum,
날짜, 사용자-facing 용어를 서버 구현에서 분리하는 경계입니다.

### 서버 상태

서버가 원본을 소유하는 데이터입니다. React Query cache가 프론트엔드의 단일 원천입니다.

### URL state

링크로 공유하거나 다시 열어야 하는 화면 위치, 필터, 탭, 정렬, 선택입니다. React Router params와
search params가 소유합니다.

### UI state

서버 원본을 변경하지 않는 임시 화면 상태입니다. 가까운 트리는 React state, 멀리 떨어진 UI
영역의 공유는 Zustand를 검토합니다.

### 영속 스냅샷

재접속 후에도 복원할 UI 설정의 versioned allowlist입니다. localStorage는 반응형 store가 아니며,
Sync Adapter가 런타임 UI state와 연결합니다.

## 관계

```text
API contract
  -> mapper
  -> 프론트 모델
  -> React Query
  -> UI

React Router <-> URL state
React state  <-> 가까운 UI state
Zustand      <-> 공유 UI state
Zustand      <-> Sync Adapter <-> 영속 스냅샷
```

## 미해결 경계

- Client v2의 workspace·team URL 계층과 선택 복원 방식은 첫 관련 기능 spec에서 확정해야 합니다.
- 인증과 권한 정보의 API contract, React Query cache, browser persistence 경계는 서버 contract와 함께
  확인해야 합니다.
- Tiptap·Yjs 협업 문서와 GraphQL entity 사이의 원본, 저장, 버전, 권한 경계는 문서 기능 시작
  전에 별도로 결정해야 합니다.

이 질문들은 확정된 제품 지식이 아닙니다. 관련 기능에서 사실과 대안을 확인한 뒤 결정으로
승격합니다.
