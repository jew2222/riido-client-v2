import { queryOptions } from '@tanstack/react-query';

import type { ProjectListItem } from '../../model/project';
import {
  normalizeProjectListFilters,
  projectKeys,
  type ProjectListFilters,
} from '../query-keys';

export interface FetchProjectListInput {
  workspaceId: string;
  filters: NormalizedFiltersArg;
}

type NormalizedFiltersArg = ReturnType<typeof normalizeProjectListFilters>;

// 주입형 [MOCK] seam: 계약 확정 시 GraphQL operation + mapper로 한 줄 교체.
export type FetchProjectList = (
  input: FetchProjectListInput,
) => Promise<readonly ProjectListItem[]>;

export interface ProjectListQueryOptionsInput {
  workspaceId: string;
  filters?: ProjectListFilters;
  fetchProjectList: FetchProjectList;
}

export function projectListQueryOptions({
  workspaceId,
  filters = {},
  fetchProjectList,
}: ProjectListQueryOptionsInput) {
  const normalizedFilters = normalizeProjectListFilters(filters);

  return queryOptions({
    queryKey: projectKeys.list(workspaceId, normalizedFilters),
    queryFn: () => fetchProjectList({ workspaceId, filters: normalizedFilters }),
  });
}
