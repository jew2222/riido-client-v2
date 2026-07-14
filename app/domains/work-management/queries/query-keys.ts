import type { WorkStatus } from "../model/work";

export type WorkListSort = "created-at-desc" | "updated-at-desc";

export interface WorkListFilters {
  search?: string;
  status?: WorkStatus;
  assigneeId?: string;
  sort?: WorkListSort;
}

export interface NormalizedWorkListFilters {
  search?: string;
  status?: WorkStatus;
  assigneeId?: string;
  sort: WorkListSort;
}

function normalizeOptionalText(value: string | undefined): string | undefined {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

export function normalizeWorkListFilters(
  filters: WorkListFilters = {},
): NormalizedWorkListFilters {
  return {
    search: normalizeOptionalText(filters.search),
    status: filters.status,
    assigneeId: normalizeOptionalText(filters.assigneeId),
    sort: filters.sort ?? "updated-at-desc",
  };
}

export const workKeys = {
  all: ["work-management"] as const,
  workspace: (workspaceId: string) =>
    [...workKeys.all, "workspace", workspaceId] as const,
  lists: (workspaceId: string) =>
    [...workKeys.workspace(workspaceId), "list"] as const,
  list: (workspaceId: string, filters: WorkListFilters = {}) =>
    [
      ...workKeys.lists(workspaceId),
      normalizeWorkListFilters(filters),
    ] as const,
  details: (workspaceId: string) =>
    [...workKeys.workspace(workspaceId), "detail"] as const,
  detail: (workspaceId: string, workId: string) =>
    [...workKeys.details(workspaceId), workId] as const,
};

export const workMutationKeys = {
  all: [...workKeys.all, "command"] as const,
  changeStatus: (workspaceId: string) =>
    [...workMutationKeys.all, workspaceId, "change-status"] as const,
};
