import { useEffect } from "react";

import { useWorkBoardUiStore } from "~/domains/work-management";

export function resetWorkspaceUiState(): void {
  useWorkBoardUiStore.getState().resetWorkBoardUi();
}

export function WorkspaceUiStateReset({
  workspaceId,
}: {
  workspaceId: string;
}) {
  useEffect(() => {
    resetWorkspaceUiState();
  }, [workspaceId]);

  return null;
}
