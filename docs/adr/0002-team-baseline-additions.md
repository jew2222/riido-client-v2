# ADR 0002: 팀 baseline 채택과 추가 결정

Date: 2026-07-15
Status: Adopted

## 맥락

Riido Client 2.0을 위해 두 개의 POC가 독립적으로 진행됐다.

- **riido-client-v2** (이 저장소): Domain Module + Query/Command Vertical Slice,
  React Router 8, React Query, Zustand, 상태 소유권·persistence 규칙, `architecture:check`
- **riido-2.0-poc**: Feature-Sliced Design(FSD), TanStack Router, i18next, ESLint/Prettier
  lean baseline, AI 협업 세팅(.claude 가드레일 · PR 템플릿), backlog 레퍼런스 슬라이스

비교 결과 FSD는 "이건 entity 규칙인가 feature 로직인가" 같은 **분류 판단이 개발자·AI마다
갈리는 회색 지대**가 반복될 것으로 예상됐고, Query/Command는 "서버 원본을 읽는가/바꾸는가"라는
상대적으로 기계적인 기준을 제공한다. 이에 **이 저장소의 구조를 팀 baseline으로 채택**하고,
riido-2.0-poc에서 검증된 컨벤션·세팅을 이 저장소로 이식하기로 했다.

## 결정

1. **아키텍처 baseline**: Domain Module + Query/Command Vertical Slice (ADR 0001·
   frontend-architecture.md 유지). Query/Command 분류는 대안(평평한 use-case 폴더,
   entity 중심 연산 집중) 대비 판단 여지가 가장 적어 유지한다.
2. **Router: TanStack Router로 전환.** 근거: type-safe route·search params
   (`validateSearch`). 필터·탭·정렬을 URL이 소유하는 규칙이 많은 제품이라 search params
   타입 안전성의 비중이 크다. routes 레이어의 "얇은 URL Adapter" 원칙은
   `app/router.tsx`(코드 기반)가 그대로 승계한다.
3. **React Query 유지 확정** (기존 미확정 항목 해소). key factory·invalidation 규칙은
   이 저장소의 기존 설계를 그대로 팀 표준으로 삼는다.
4. **Widget 개념 추가.** "데이터를 소유한 조합 UI로, 둘 이상의 Page가 재사용하는 것."
   단일 Context 조합은 `domains/<context>/widgets/`, 복수 Context 조합은 최상위
   `widgets/`. 선제 생성 금지 — 두 번째 사용처가 생길 때 승격.
5. **i18n 초기 도입** (팀 확정 사항 이행): i18next + react-i18next, ko/en fallback ko,
   Context 단위 namespace, stable code→label resolver, 하드코딩 문구 금지.
6. **lint/format**: ESLint flat(lean) + Prettier — 포맷은 Prettier 전담, lint는 버그 예방
   전담, 아키텍처 경계는 architecture:check 전담.
7. **stable code 표기 camelCase 통일** (`inProgress`). i18n key와 1:1 매핑,
   서버 계약 확정 시 같은 표기로 정렬.
8. **AI 협업 세팅 이식**: .claude/settings.json 가드레일, CLAUDE.md(AGENTS.md 포인터),
   사람+AI 공용 PR 템플릿, .mcp.json. 기존 AGENTS.md·CONTEXT.md·skills와 병행.
9. **수정 폼 규칙**: 초기값=Query, 폼·제출=Command, 타이핑=React state, 조합=Page.
10. **Read model 승격 기준**: 같은 read model이 둘 이상의 Slice에서 반복되면
    Context `model/`로 승격.

## 미결 사항

- **Bounded Context 경계·이름**: 5~6개 예상. 서버 유비쿼터스 언어와 정렬 후 확정
  (예: 인증 영역 — 서버는 Authentication/Authorization 용어 사용 가능성, 미정).
- **데이터/API 계약**: GraphQL 세팅은 잠정. 계약 확정 시 주입형 fetch/mutation seam을
  operation + mapper로 교체.

## 검토한 대안

| 대안                                         | 판단                                                                                                            |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| FSD를 baseline으로 하고 Q/C를 이식           | 레이어 우선 분류법과 Q/C가 충돌(taxonomy 파괴). 이식 방향은 이 저장소 쪽이 덧셈이므로 기각                      |
| Query/Command 대신 평평한 `use-cases/<이름>` | "읽기/쓰기"라는 기계적 기준을 버리게 되어 분류 모호성이 되레 증가. 기각                                         |
| React Router 8 유지                          | search params 타입 안전을 위해 라우트마다 수동 정규화 필요. routes가 얇은 지금이 전환 비용 최저점이라 지금 전환 |
| widget 없이 Page 조합만                      | 합성 화면이 많은 제품 특성상 Page 비대화·조합 중복 예상. 승격 규칙과 함께 도입                                  |

## 결과

- 이 저장소가 Riido Client 2.0의 단일 baseline이 된다. riido-2.0-poc은 부품 공급원
  역할을 마치고 아카이브 예정.
- `pnpm check` = architecture:check → lint → test → typecheck → build.
