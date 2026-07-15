# CLAUDE.md — Riido Client v2

이 저장소의 AI 에이전트 규칙 정본은 **[AGENTS.md](AGENTS.md)** 다 (Claude·Codex 공용).
아키텍처·배치 기준은 [docs/architecture/frontend-architecture.md](docs/architecture/frontend-architecture.md),
공용 용어는 [CONTEXT.md](CONTEXT.md)를 따른다.

## 이 저장소에서 추가로 지킬 것

- 검증 명령: `pnpm check` (architecture:check → lint → test → typecheck → build).
  PR 체크리스트는 실제 실행 결과로만 채운다 — 추측 금지.
- `git push`·배포 명령 실행 금지. `.env*` 읽기 금지 (.claude/settings.json이 강제).
- **커밋 메시지에 AI co-author / `Co-Authored-By` 등 AI 트레일러를 넣지 말 것.**
- 화면 문구 하드코딩 금지 — 판단은 stable code, 표시는 `~/shared/i18n`의 `t()`/label.
