import { describe, expect, it } from "vitest";

import { createWorkspacePersistenceKey } from "./storage-scope";

describe("createWorkspacePersistenceKey", () => {
  it("isolates persisted values by user and workspace", () => {
    expect(
      createWorkspacePersistenceKey("app-shell-preferences", {
        userId: "user-1",
        workspaceId: "workspace-1",
      }),
    ).toBe(
      "riido:v2:user:user-1:workspace:workspace-1:app-shell-preferences",
    );

    expect(
      createWorkspacePersistenceKey("app-shell-preferences", {
        userId: "user-1",
        workspaceId: "workspace-1",
      }),
    ).not.toBe(
      createWorkspacePersistenceKey("app-shell-preferences", {
        userId: "user-1",
        workspaceId: "workspace-2",
      }),
    );
  });

  it("rejects a missing scope instead of falling back to a shared bucket", () => {
    expect(() =>
      createWorkspacePersistenceKey("app-shell-preferences", {
        userId: "user-1",
        workspaceId: " ",
      }),
    ).toThrow("workspaceId is required");
  });
});
