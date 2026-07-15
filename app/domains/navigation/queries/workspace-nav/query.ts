import { queryOptions } from '@tanstack/react-query';

import type { NavTeam } from '../../model/nav-tree';
import { navigationKeys } from '../query-keys';

export interface FetchWorkspaceNavInput {
  workspaceId: string;
}

// 주입형 seam: 계약 확정 전에는 [MOCK] 구현을, 확정 후에는 GraphQL operation + mapper를
// 한 줄 교체로 넣는다. 생성 타입 -> mapper -> NavTeam(프론트 모델) 경계는 이 함수 구현에 둔다.
export type FetchWorkspaceNav = (
  input: FetchWorkspaceNavInput,
) => Promise<readonly NavTeam[]>;

export interface WorkspaceNavQueryOptionsInput {
  workspaceId: string;
  fetchWorkspaceNav: FetchWorkspaceNav;
}

export function workspaceNavQueryOptions({
  workspaceId,
  fetchWorkspaceNav,
}: WorkspaceNavQueryOptionsInput) {
  return queryOptions({
    queryKey: navigationKeys.teams(workspaceId),
    queryFn: () => fetchWorkspaceNav({ workspaceId }),
  });
}
