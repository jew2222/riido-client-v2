import {
  createWorkspacePersistenceKey,
  type WorkspacePersistenceScope,
} from './storage-scope';

export type StoredAppShellDensity = 'comfortable' | 'compact';

export interface StoredAppShellPreferences {
  sidebarCollapsed: boolean;
  density: StoredAppShellDensity;
}

interface StoredAppShellPreferencesEnvelopeV1 {
  version: 1;
  value: StoredAppShellPreferences;
}

interface StoredAppShellPreferencesEnvelopeV2 {
  version: 2;
  value: StoredAppShellPreferences;
}

interface ParsedAppShellPreferences {
  value: StoredAppShellPreferences;
  migrated: boolean;
}

const APP_SHELL_PREFERENCES_RESOURCE = 'app-shell-preferences';
const APP_SHELL_PREFERENCES_VERSION = 2;

function getStorageKey(scope: WorkspacePersistenceScope): string {
  return createWorkspacePersistenceKey(APP_SHELL_PREFERENCES_RESOURCE, scope);
}

function getLocalStorage(): Storage | null {
  if (typeof window === 'undefined') return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isStoredAppShellPreferences(
  value: unknown,
): value is StoredAppShellPreferences {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.sidebarCollapsed === 'boolean' &&
    (candidate.density === 'comfortable' || candidate.density === 'compact')
  );
}

function parseAppShellPreferences(
  serializedValue: string,
): ParsedAppShellPreferences | null {
  try {
    const envelope = JSON.parse(serializedValue) as {
      version?: unknown;
      value?: unknown;
    };

    if (!isStoredAppShellPreferences(envelope.value)) {
      return null;
    }

    if (envelope.version === APP_SHELL_PREFERENCES_VERSION) {
      return { value: envelope.value, migrated: false };
    }

    if (envelope.version === 1) {
      const legacyEnvelope: StoredAppShellPreferencesEnvelopeV1 = {
        version: 1,
        value: envelope.value,
      };

      return { value: legacyEnvelope.value, migrated: true };
    }

    return null;
  } catch {
    return null;
  }
}

function serializeAppShellPreferences(
  preferences: StoredAppShellPreferences,
): string {
  const envelope: StoredAppShellPreferencesEnvelopeV2 = {
    version: APP_SHELL_PREFERENCES_VERSION,
    value: preferences,
  };

  return JSON.stringify(envelope);
}

export function readAppShellPreferences(
  scope: WorkspacePersistenceScope,
): StoredAppShellPreferences | null {
  const storage = getLocalStorage();
  if (!storage) return null;
  const storageKey = getStorageKey(scope);

  try {
    const serializedValue = storage.getItem(storageKey);
    if (serializedValue === null) return null;

    const parsed = parseAppShellPreferences(serializedValue);
    if (parsed === null) {
      storage.removeItem(storageKey);
      return null;
    }

    if (parsed.migrated) {
      storage.setItem(storageKey, serializeAppShellPreferences(parsed.value));
    }

    return parsed.value;
  } catch {
    return null;
  }
}

export function writeAppShellPreferences(
  scope: WorkspacePersistenceScope,
  preferences: StoredAppShellPreferences,
): void {
  const storage = getLocalStorage();
  if (!storage) return;

  try {
    storage.setItem(
      getStorageKey(scope),
      serializeAppShellPreferences(preferences),
    );
  } catch {
    // Storage quota, private mode, and browser policy failures must not break UI state.
  }
}

export function clearAppShellPreferences(
  scope: WorkspacePersistenceScope,
): void {
  const storage = getLocalStorage();
  if (!storage) return;

  try {
    storage.removeItem(getStorageKey(scope));
  } catch {
    // A persistence failure must not break the in-memory UI state.
  }
}

export function subscribeAppShellPreferences(
  scope: WorkspacePersistenceScope,
  listener: (preferences: StoredAppShellPreferences | null) => void,
): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const storageKey = getStorageKey(scope);

  const handleStorage = (event: StorageEvent) => {
    const storage = getLocalStorage();
    if (!storage || event.storageArea !== storage) return;
    if (event.key !== storageKey) return;

    const parsed =
      event.newValue === null
        ? null
        : (parseAppShellPreferences(event.newValue)?.value ?? null);

    listener(parsed);
  };

  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
}
