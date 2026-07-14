import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { workKeys } from "../../queries/query-keys";
import { invalidateAfterWorkStatusChange } from "./mutation";

describe("invalidateAfterWorkStatusChange", () => {
  it("invalidates every list variant and only the changed detail", async () => {
    const queryClient = new QueryClient();
    const workspaceId = "workspace-1";
    const changedWorkId = "work-1";

    queryClient.setQueryData(
      workKeys.list(workspaceId, { status: "in-progress" }),
      [],
    );
    queryClient.setQueryData(
      workKeys.list(workspaceId, { status: "completed" }),
      [],
    );
    queryClient.setQueryData(
      workKeys.detail(workspaceId, changedWorkId),
      { id: changedWorkId },
    );
    queryClient.setQueryData(workKeys.detail(workspaceId, "work-2"), {
      id: "work-2",
    });

    await invalidateAfterWorkStatusChange(
      queryClient,
      workspaceId,
      changedWorkId,
    );

    expect(
      queryClient.getQueryState(
        workKeys.list(workspaceId, { status: "in-progress" }),
      )?.isInvalidated,
    ).toBe(true);
    expect(
      queryClient.getQueryState(
        workKeys.list(workspaceId, { status: "completed" }),
      )?.isInvalidated,
    ).toBe(true);
    expect(
      queryClient.getQueryState(
        workKeys.detail(workspaceId, changedWorkId),
      )?.isInvalidated,
    ).toBe(true);
    expect(
      queryClient.getQueryState(workKeys.detail(workspaceId, "work-2"))
        ?.isInvalidated,
    ).toBe(false);
  });
});
