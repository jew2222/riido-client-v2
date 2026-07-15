// @vitest-environment jsdom

import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it } from 'vitest';

import { useWorkBoardUiStore, workKeys } from '~/domains/work-management';
import {
  readAppShellPreferences,
  writeAppShellPreferences,
} from '~/shared/persistence';
import { useAppShellUiStore } from '~/shared/ui-state/app-shell';

import { resetClientState } from './reset-client-state';

const persistenceScope = {
  userId: 'user-1',
  workspaceId: 'workspace-1',
};

describe('resetClientState', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('clears cache, in-memory UI state, and the active persistence scope', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(workKeys.list('workspace-1'), [{ id: 'work-1' }]);
    useWorkBoardUiStore.getState().toggleWorkSelection('work-1');
    useAppShellUiStore.getState().setSidebarCollapsed(true);
    writeAppShellPreferences(persistenceScope, {
      sidebarCollapsed: true,
      density: 'compact',
    });

    resetClientState({ queryClient, persistenceScope });

    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    expect(useWorkBoardUiStore.getState().selectedWorkIds).toEqual([]);
    expect(useAppShellUiStore.getState().sidebarCollapsed).toBe(false);
    expect(readAppShellPreferences(persistenceScope)).toBeNull();
  });
});
