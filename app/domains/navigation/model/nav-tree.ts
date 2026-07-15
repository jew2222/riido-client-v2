// 좌측 네비게이션의 도메인 무지 read model + 정적 트리 규칙 (React 없음).
// 표시 문구는 여기서 갖지 않는다 — 항목은 stable code로만 두고 label은 navigation namespace가 그린다.
//
// 구조는 1.0 좌측 네비와 1:1로 맞춘다(마이그레이션 PoC의 시각 패리티 목표).
// NOTE(§8): 워크플로우 개편에서 '대기(intake)/백로그(backlog)'는 Task 상태 카테고리로 흡수될 예정이다.
// 지금은 1.0과 동일한 UI 검토가 목적이므로 원 구조를 유지하고, 흡수 시 children만 제거하면 된다.

// 팀 하위 네비 최상위 섹션 stable code (camelCase). i18n key `navigation:section.<id>`와 1:1.
export const navSectionIds = [
  'taskManagement',
  'sprints',
  'meetings',
  'savedViews',
] as const;

export type NavSectionId = (typeof navSectionIds)[number];

// 작업 관리 하위 항목 stable code. i18n key `navigation:item.<id>`와 1:1.
export const taskSubItemIds = ['intake', 'backlog', 'taskList'] as const;

export type TaskSubItemId = (typeof taskSubItemIds)[number];

export type NavItemKey = NavSectionId | TaskSubItemId;

// stable code -> URL 세그먼트. 매직 문자열을 여러 곳에 흩지 않기 위한 단일 출처.
const navPathSegments: Record<NavItemKey, string> = {
  taskManagement: 'tasks',
  sprints: 'sprints',
  meetings: 'meetings',
  savedViews: 'views',
  intake: 'intakes',
  backlog: 'backlogs',
  taskList: 'list',
};

export interface NavSubItem {
  id: TaskSubItemId;
  // 1.0의 '대기' 배지처럼 미처리 개수를 노출하는 항목 표시.
  showsCount?: boolean;
}

export interface NavSection {
  id: NavSectionId;
  children?: readonly NavSubItem[];
}

// 1.0 TEAM_MENUS와 동일한 정적 트리.
export const teamNavSections: readonly NavSection[] = [
  {
    id: 'taskManagement',
    children: [
      { id: 'intake', showsCount: true },
      { id: 'backlog' },
      { id: 'taskList' },
    ],
  },
  { id: 'sprints' },
  { id: 'meetings' },
  { id: 'savedViews' },
];

// 서버가 원본을 소유하는 팀. name은 사용자 생성 콘텐츠이므로 번역하지 않고 원문 보존한다.
export interface NavTeam {
  id: string;
  name: string;
  key: string;
}

// 팀 네비 경로 빌더. 라우트·링크가 문자열을 직접 조합하지 않도록 한 곳으로 모은다(grep-ability).
export function buildTeamNavPath(
  workspaceId: string,
  teamKey: string,
  item: NavItemKey,
): string {
  return `/workspaces/${workspaceId}/teams/${teamKey}/${navPathSegments[item]}`;
}
