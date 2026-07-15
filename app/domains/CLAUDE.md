# domains/ — Bounded Context 규칙

- 읽기는 `queries/<use-case>`, 서버 원본 변경은 `commands/<use-case>`. 판단이 애매하면
  "mutation을 쏘는가"로 정한다. 모달 열기 등 UI 동작은 둘 다 아님(React state/ui-state).
- Context 밖에서는 이 폴더의 `index.ts` Public API만 import (deep import 금지 — architecture:check 강제).
- queryKey/mutationKey는 `queries/query-keys.ts` factory만 사용. 인라인 배열 금지.
- `model/`은 둘 이상의 Slice가 공유하는 규칙만, `ui/`는 fetch 없는 표현 컴포넌트만,
  `widgets/`는 자기 Context의 Query+Command 조합만 (복수 Context 조합은 최상위 widgets/).
- 화면 문구 하드코딩 금지 — stable code + `t()`/label.
