import { queryOptions } from '@tanstack/react-query';

import type { WorkListItem } from '../../model/work';
import {
  normalizeWorkListFilters,
  workKeys,
  type WorkListFilters,
} from '../query-keys';

export interface FetchWorkListInput {
  workspaceId: string;
  filters: WorkListFilters;
}

export type FetchWorkList = (
  input: FetchWorkListInput,
) => Promise<readonly WorkListItem[]>;

export interface WorkListQueryOptionsInput {
  workspaceId: string;
  filters?: WorkListFilters;
  fetchWorkList: FetchWorkList;
}

export function workListQueryOptions({
  workspaceId,
  filters = {},
  fetchWorkList,
}: WorkListQueryOptionsInput) {
  const normalizedFilters = normalizeWorkListFilters(filters);

  return queryOptions({
    queryKey: workKeys.list(workspaceId, normalizedFilters),
    queryFn: () =>
      fetchWorkList({
        workspaceId,
        filters: normalizedFilters,
      }),
  });
}
