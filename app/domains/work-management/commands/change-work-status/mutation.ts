import { mutationOptions, type QueryClient } from "@tanstack/react-query";

import type { WorkStatus } from "../../model/work";
import { workKeys, workMutationKeys } from "../../queries/query-keys";

export interface ChangeWorkStatusInput {
  workId: string;
  status: WorkStatus;
}

export type ChangeWorkStatus = (
  input: ChangeWorkStatusInput,
) => Promise<void>;

export async function invalidateAfterWorkStatusChange(
  queryClient: QueryClient,
  workspaceId: string,
  workId: string,
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: workKeys.lists(workspaceId) }),
    queryClient.invalidateQueries({
      queryKey: workKeys.detail(workspaceId, workId),
    }),
  ]);
}

export interface ChangeWorkStatusMutationOptionsInput {
  workspaceId: string;
  queryClient: QueryClient;
  changeWorkStatus: ChangeWorkStatus;
}

export function changeWorkStatusMutationOptions(
  {
    workspaceId,
    queryClient,
    changeWorkStatus,
  }: ChangeWorkStatusMutationOptionsInput,
) {
  return mutationOptions({
    mutationKey: workMutationKeys.changeStatus(workspaceId),
    mutationFn: changeWorkStatus,
    onSuccess: async (_, input) => {
      await invalidateAfterWorkStatusChange(
        queryClient,
        workspaceId,
        input.workId,
      );
    },
  });
}
