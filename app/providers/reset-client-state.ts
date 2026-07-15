import type { QueryClient } from '@tanstack/react-query';

import { useWorkBoardUiStore } from '~/domains/work-management';
import {
  clearAppShellPreferences,
  type WorkspacePersistenceScope,
} from '~/shared/persistence';
import { useAppShellUiStore } from '~/shared/ui-state/app-shell';

export interface ResetClientStateInput {
  queryClient: QueryClient;
  persistenceScope: WorkspacePersistenceScope;
}

export function resetClientState({
  queryClient,
  persistenceScope,
}: ResetClientStateInput): void {
  queryClient.clear();
  useWorkBoardUiStore.getState().resetWorkBoardUi();
  useAppShellUiStore.getState().resetPreferences();
  clearAppShellPreferences(persistenceScope);
}
