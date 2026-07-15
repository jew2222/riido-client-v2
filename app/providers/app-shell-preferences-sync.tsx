import { useEffect } from 'react';

import {
  readAppShellPreferences,
  type StoredAppShellPreferences,
  subscribeAppShellPreferences,
  type WorkspacePersistenceScope,
  writeAppShellPreferences,
} from '~/shared/persistence';
import {
  type AppShellUiPreferences,
  defaultAppShellUiPreferences,
  selectAppShellUiPreferences,
  useAppShellUiStore,
} from '~/shared/ui-state/app-shell';

function toUiPreferences(
  stored: StoredAppShellPreferences | null,
): AppShellUiPreferences {
  return stored ?? defaultAppShellUiPreferences;
}

function toStoredPreferences(
  preferences: AppShellUiPreferences,
): StoredAppShellPreferences {
  return {
    sidebarCollapsed: preferences.sidebarCollapsed,
    density: preferences.density,
  };
}

export function AppShellPreferencesSync({
  scope,
}: {
  scope: WorkspacePersistenceScope;
}) {
  const { userId, workspaceId } = scope;

  useEffect(() => {
    const store = useAppShellUiStore;
    let applyingExternalSnapshot = false;
    const activeScope = { userId, workspaceId };

    store.getState().resetPreferences();

    const storedPreferences = readAppShellPreferences(activeScope);
    if (storedPreferences) {
      store
        .getState()
        .applyPreferencesSnapshot(toUiPreferences(storedPreferences));
    }

    const unsubscribeStore = store.subscribe((state, previousState) => {
      if (applyingExternalSnapshot) return;
      if (
        state.sidebarCollapsed === previousState.sidebarCollapsed &&
        state.density === previousState.density
      ) {
        return;
      }

      writeAppShellPreferences(
        activeScope,
        toStoredPreferences(selectAppShellUiPreferences(state)),
      );
    });

    const unsubscribeStorage = subscribeAppShellPreferences(
      activeScope,
      (preferences) => {
        applyingExternalSnapshot = true;
        store.getState().applyPreferencesSnapshot(toUiPreferences(preferences));
        applyingExternalSnapshot = false;
      },
    );

    return () => {
      unsubscribeStore();
      unsubscribeStorage();
    };
  }, [userId, workspaceId]);

  return null;
}
