# ADR 0001: 최소 AI 개발 운영 구조

Date: 2026-07-14
Status: Adopted

## 맥락

Riido Client v2는 초기 구조를 만드는 단계이고, 사람과 Agent가 같은 저장소에서 반복적으로 기능을
구현할 예정입니다. 모델의 일회성 답변에 의존하지 않으려면 어떻게 판단하고, 검증하고, 기록할지를
저장소의 작동 방식으로 고정해야 합니다.

반면 모든 작업에 문서, spec, ADR, 여러 skill을 요구하면 greenfield의 속도를 향상하기보다 절차 비용을
늘릴 가능성이 큽니다.

## 결정

상시 문서 3개, repo-local workflow skill 1개, 실행 가능한 검증 명령, 필요할 때만 생성하는 ADR로
최소 운영 구조를 구성합니다.

| 구성 | 책임 |
| --- | --- |
| `README.md` | 이 저장소의 목적, 실행법, 문서 지도 |
| `AGENTS.md` | 모든 작업에 항상 적용하는 불변 원칙과 완료 기준 |
| `CONTEXT.md` | Riido OS의 canonical 용어와 client v2 판단을 연결하는 entry point |
| `feature-delivery` | 모호하거나 여러 경계에 걸친 기능의 실행 순서 |
| `pnpm check` | 아키텍처 경계, 테스트, 타입, production build 피드백 |
| `docs/adr/` | 되돌리기 어려운 선택의 근거와 대안 |

작고 명확한 변경은 skill을 호출하지 않고 바로 실행합니다. `feature-delivery`는 완료 조건이 필요하거나
Route, API, 상태 소유자, Slice, Bounded Context 중 여러 경계를 건드릴 때 사용합니다.

## 선택 이유

1. **책임 분리**: 기준, 공통 언어, 실행 순서, 결정 기록을 다른 위치에 두어 한 문서가 비대해지는 것을 막습니다.
2. **작은 context cost**: 모든 턴에는 짧은 skill description만 노출하고, 상세 workflow는 조건이 맞을 때만 읽습니다.
3. **실행 가능한 피드백**: 문서에서 품질을 약속하는 데 그치지 않고 `pnpm check`로 위반을 감지합니다.
4. **작업 비용의 비례성**: 작은 작업은 빠르게 처리하고, 모호성과 위험이 커질수록 절차를 높입니다.
5. **Closed Loop**: 단일 구현 상세는 작업에 남기고, 반복할 학습만 repo 기준이나 Riido OS로 승격합니다.

## 검토한 대안

| 대안 | 강점 | 한계 | 판단 |
| --- | --- | --- | --- |
| Matt Pocock skill 전체 설치 | 즉시 사용 가능한 engineering workflow가 많음 | 이 저장소의 Issue tracker, 팀 규모, 검증 습관이 아직 확정되지 않음 | 전체 설치 안 함 |
| `AGENTS.md` 하나에 모두 기록 | 탐색이 단순함 | 항상 로드되는 문서가 커지고 원칙과 순서가 섞임 | 상시 기준만 남김 |
| Skill에 모두 기록 | workflow를 재사용하기 쉬움 | 사람이 저장소 기준을 찾기 어렵고 skill이 실행되지 않으면 기준이 사라짐 | 순서만 skill로 분리 |
| 문서·skill 없이 운영 | 초기 속도가 가장 빠름 | Agent와 작업자마다 판단·검증·기록이 달라짐 | 장기 변경 비용을 막지 못함 |
| 모든 작업에 spec·ADR 의무화 | 추적성이 높아짐 | 작은 수정까지 절차화하여 문서 부채가 생김 | 작업 크기별 routing 채택 |

## 작동 구조

```text
회사·제품 기준                  저장소 실행
Riido OS                           riido-client-v2
   |                                      |
   +--> CONTEXT.md -----------------------+  공통 언어와 미해결 경계
                                          |
   작업 Issue·spec·cycle ------------------+  문제·범위·완료 조건
                                          |
                                          v
                                  feature-delivery
                               맥락 -> 계약 -> 구현
                                          |
                                          v
                     pnpm check + Spec review + Code review
                                          |
                         +----------------+----------------+
                         |                                 |
                         v                                 v
                 단일 실행 기록                    반복 학습
                  Commit·PR·Issue                 AGENTS·ADR·Riido OS
```

## 예상 결과와 비용

긍정적 결과:

- 구현 전에 상태와 데이터의 소유권이 드러납니다.
- 기능 완료 여부를 사용자 행동과 검증 명령으로 판단할 수 있습니다.
- 중요한 결정과 반복 학습을 나중에 다시 찾을 수 있습니다.

비용과 위험:

- `AGENTS.md`가 계속 커지면 상시 context cost가 높아집니다.
- workflow를 모든 작업에 적용하면 실행 속도가 느려집니다.
- 문서와 코드가 함께 검토되지 않으면 기준이 stale해질 수 있습니다.

## 검증과 재검토

첫 실제 기능에 `feature-delivery`를 적용한 뒤 다음을 확인합니다.

- 동일한 맥락을 반복해 설명하는 횟수가 줄었는가?
- 구현 전에 source of truth와 소유권 충돌을 발견했는가?
- 완료 조건과 검증 명령이 실제 품질 판단에 도움이 됐는가?
- 단일 작업 상세가 기준 문서에 쌓이지 않았는가?
- 작은 작업의 절차 비용이 지나치지 않았는가?

반복되는 마찰은 skill이나 `AGENTS.md`에 반영합니다. 이 저장소를 넘는 학습은 Riido OS의
`ssot/engineering/` 또는 `ai/workflows/`로 승격합니다.
