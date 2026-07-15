// navigation Context의 query key factory. inline 배열 key 금지 — architecture:check가 강제.
// Workspace 소유 데이터이므로 workspaceId 없이 key를 만들지 않는다.
export const navigationKeys = {
  all: ['navigation'] as const,
  workspace: (workspaceId: string) =>
    [...navigationKeys.all, 'workspace', workspaceId] as const,
  teams: (workspaceId: string) =>
    [...navigationKeys.workspace(workspaceId), 'teams'] as const,
};
