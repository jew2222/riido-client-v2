export interface WorkspacePersistenceScope {
  userId: string;
  workspaceId: string;
}

function requireKeySegment(value: string, field: string): string {
  const normalized = value.trim();
  if (!normalized) {
    throw new Error(`${field} is required for scoped persistence.`);
  }

  return encodeURIComponent(normalized);
}

export function createWorkspacePersistenceKey(
  resource: string,
  scope: WorkspacePersistenceScope,
): string {
  const normalizedResource = resource.trim();
  if (!/^[a-z0-9-]+$/.test(normalizedResource)) {
    throw new Error(
      "Persistence resource names must use lowercase letters, numbers, and hyphens.",
    );
  }

  const userId = requireKeySegment(scope.userId, "userId");
  const workspaceId = requireKeySegment(scope.workspaceId, "workspaceId");

  return `riido:v2:user:${userId}:workspace:${workspaceId}:${normalizedResource}`;
}
