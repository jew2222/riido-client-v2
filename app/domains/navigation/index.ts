/**
 * navigation Bounded Context Public API.
 *
 * 좌측 네비게이션의 read model(팀 트리)과 정적 섹션 규칙을 소유한다.
 * anti-usage: 사이드바 접힘·너비 같은 앱 쉘 UI 상태는 여기 두지 않는다
 * (그건 `~/shared/ui-state/app-shell` 소유). 프로젝트 목록 등 다른 Context 조합은
 * Page/Widget에서 `renderTeamExtra` 슬롯으로 주입한다 — 이 Context는 그들을 import하지 않는다.
 */
export {
  buildTeamNavPath,
  type NavSection,
  type NavSectionId,
  navSectionIds,
  type NavTeam,
  teamNavSections,
} from './model/nav-tree';
export { navigationKeys } from './queries/query-keys';
export {
  type FetchWorkspaceNav,
  type FetchWorkspaceNavInput,
  workspaceNavQueryOptions,
  type WorkspaceNavQueryOptionsInput,
  WorkspaceNavView,
  type WorkspaceNavViewProps,
} from './queries/workspace-nav';
export { NavItem, type NavItemProps } from './ui/nav-item';
