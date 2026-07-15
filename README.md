# Riido Client v2

Riido 2.0의 React Router 기반 클라이언트입니다.

## 시작하기

Node.js 22.22 이상과 pnpm 10 이상이 필요합니다. 저장소의 `.nvmrc`는 Node.js 24를 사용합니다.

```bash
pnpm install
pnpm dev
```

이 앱은 런타임 SSR을 사용하지 않는 SPA입니다. Production build는 `build/client`에 생성되며,
로컬에서는 아래처럼 모든 경로를 `index.html`로 fallback해 실행합니다.

```bash
pnpm build
pnpm start
```

## 검증

```bash
pnpm architecture:check
pnpm test
pnpm typecheck
pnpm check
```

`check`는 import 아키텍처 경계, 단위 테스트, TypeScript, production build를 차례로 확인합니다.

## 아키텍처

Domain Module + Query/Command 기반 Vertical Slice를 사용합니다.
구조, 의사결정 배경, UI 배치와 import 규칙은
[프론트엔드 아키텍처](docs/architecture/frontend-architecture.md)에서 확인할 수 있습니다.

## AI 개발 운영 구조

이 저장소는 상시 기준과 작업별 맥락을 분리합니다.

| 위치                                                               | 역할                                                                      |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| [AGENTS.md](AGENTS.md)                                             | 모든 작업에 항상 적용하는 불변 원칙과 완료 기준                           |
| [CONTEXT.md](CONTEXT.md)                                           | Riido OS의 기준 용어를 찾고 client v2의 경계를 해석하는 entry point       |
| [Feature Delivery skill](.agents/skills/feature-delivery/SKILL.md) | 모호함이나 여러 경계를 포함한 기능의 범위 정의부터 검증까지 orchestration |
| [Architecture](docs/architecture/frontend-architecture.md)         | 코드 구조와 의존성 방향                                                   |
| [ADR](docs/adr/)                                                   | 되돌리기 어려운 기술 결정과 그 근거                                       |

작고 명확한 수정은 바로 실행합니다. 완료 기준이나 데이터·상태 경계를 먼저
정해야 하는 기능은 `feature-delivery` workflow를 사용합니다. 작업별 임시 정보는
저장소 기준 문서에 복제하지 않고 Issue, spec 또는 Riido OS cycle에 남깁니다.
