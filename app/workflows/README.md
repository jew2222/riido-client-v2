# Workflows

둘 이상의 Bounded Context를 가로지르는 사용자 흐름만 이곳에서 조합합니다.
각 도메인의 `index.ts` Public API만 사용하며, 단일 Context의 Query나 Command는
해당 도메인 내부에 둡니다. 실제 Workflow가 생기기 전에는 하위 폴더를 만들지 않습니다.
