// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest';

import {
  clearAppShellPreferences,
  readAppShellPreferences,
  writeAppShellPreferences,
} from './app-shell-preferences-storage';
import { createWorkspacePersistenceKey } from './storage-scope';

const scope = {
  userId: 'user-1',
  workspaceId: 'workspace-1',
};
const storageKey = createWorkspacePersistenceKey(
  'app-shell-preferences',
  scope,
);

describe('app shell preferences storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('stores and reads the versioned allowlisted snapshot', () => {
    const preferences = {
      sidebarCollapsed: true,
      density: 'compact' as const,
    };

    writeAppShellPreferences(scope, preferences);

    expect(readAppShellPreferences(scope)).toEqual(preferences);
    expect(JSON.parse(window.localStorage.getItem(storageKey) ?? '{}')).toEqual(
      {
        version: 2,
        value: preferences,
      },
    );
  });

  it('discards an unsupported version', () => {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        version: 3,
        value: { sidebarCollapsed: true, density: 'compact' },
      }),
    );

    expect(readAppShellPreferences(scope)).toBeNull();
    expect(window.localStorage.getItem(storageKey)).toBeNull();
  });

  it('discards malformed values instead of leaking them into UI state', () => {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        version: 1,
        value: { sidebarCollapsed: 'yes', density: 'dense' },
      }),
    );

    expect(readAppShellPreferences(scope)).toBeNull();
    expect(window.localStorage.getItem(storageKey)).toBeNull();
  });

  it('can clear a persisted snapshot without touching a Zustand store', () => {
    writeAppShellPreferences(scope, {
      sidebarCollapsed: true,
      density: 'comfortable',
    });

    clearAppShellPreferences(scope);

    expect(readAppShellPreferences(scope)).toBeNull();
  });

  it('migrates a valid version 1 snapshot to the current envelope', () => {
    const preferences = {
      sidebarCollapsed: true,
      density: 'compact' as const,
    };
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ version: 1, value: preferences }),
    );

    expect(readAppShellPreferences(scope)).toEqual(preferences);
    expect(JSON.parse(window.localStorage.getItem(storageKey) ?? '{}')).toEqual(
      {
        version: 2,
        value: preferences,
      },
    );
  });

  it('does not expose one workspace snapshot to another workspace', () => {
    writeAppShellPreferences(scope, {
      sidebarCollapsed: true,
      density: 'compact',
    });

    expect(
      readAppShellPreferences({ ...scope, workspaceId: 'workspace-2' }),
    ).toBeNull();
  });
});
