import { mutationOptions, type QueryClient } from '@tanstack/react-query';

import { projectKeys, projectMutationKeys } from '../../queries/query-keys';

export interface CreateProjectInput {
  name: string;
}

// 주입형 [MOCK] seam: 계약 확정 시 GraphQL mutation + mapper로 한 줄 교체.
export type CreateProject = (input: CreateProjectInput) => Promise<void>;

// 생성 성공 시 영향 범위: 해당 Workspace의 모든 필터 조합 목록만 invalidate.
// 다른 Workspace와 개별 detail은 건드리지 않는다.
export async function invalidateAfterProjectCreate(
  queryClient: QueryClient,
  workspaceId: string,
) {
  await queryClient.invalidateQueries({
    queryKey: projectKeys.lists(workspaceId),
  });
}

export interface CreateProjectMutationOptionsInput {
  workspaceId: string;
  queryClient: QueryClient;
  createProject: CreateProject;
}

export function createProjectMutationOptions({
  workspaceId,
  queryClient,
  createProject,
}: CreateProjectMutationOptionsInput) {
  return mutationOptions({
    mutationKey: projectMutationKeys.create(workspaceId),
    mutationFn: createProject,
    onSuccess: async () => {
      await invalidateAfterProjectCreate(queryClient, workspaceId);
    },
  });
}
