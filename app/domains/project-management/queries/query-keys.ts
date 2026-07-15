// project-management Context의 key factory. inline 배열 key 금지(architecture:check 강제).
// Project는 Workspace 귀속이므로 workspaceId 없이 key를 만들지 않는다.
export type ProjectListSort = 'created-at-desc' | 'name-asc';

export interface ProjectListFilters {
  search?: string;
  sort?: ProjectListSort;
}

export interface NormalizedProjectListFilters {
  search?: string;
  sort: ProjectListSort;
}

function normalizeOptionalText(value: string | undefined): string | undefined {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

// trim·기본 정렬처럼 의미가 같은 입력을 같은 key/API input으로 정규화한다.
export function normalizeProjectListFilters(
  filters: ProjectListFilters = {},
): NormalizedProjectListFilters {
  return {
    search: normalizeOptionalText(filters.search),
    sort: filters.sort ?? 'created-at-desc',
  };
}

export const projectKeys = {
  all: ['project-management'] as const,
  workspace: (workspaceId: string) =>
    [...projectKeys.all, 'workspace', workspaceId] as const,
  lists: (workspaceId: string) =>
    [...projectKeys.workspace(workspaceId), 'list'] as const,
  list: (workspaceId: string, filters: ProjectListFilters = {}) =>
    [
      ...projectKeys.lists(workspaceId),
      normalizeProjectListFilters(filters),
    ] as const,
  details: (workspaceId: string) =>
    [...projectKeys.workspace(workspaceId), 'detail'] as const,
  detail: (workspaceId: string, projectId: string) =>
    [...projectKeys.details(workspaceId), projectId] as const,
};

export const projectMutationKeys = {
  all: [...projectKeys.all, 'command'] as const,
  create: (workspaceId: string) =>
    [...projectMutationKeys.all, workspaceId, 'create'] as const,
};
