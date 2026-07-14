import { beforeEach, describe, expect, it } from "vitest";

import {
  useWorkBoardUiStore,
  workBoardUiSelectors,
} from "./work-board-ui-store";

describe("work board UI store", () => {
  beforeEach(() => {
    useWorkBoardUiStore.getState().resetWorkBoardUi();
  });

  it("exposes focused selectors and explicit actions", () => {
    workBoardUiSelectors.toggleWorkSelection(
      useWorkBoardUiStore.getState(),
    )("work-1");

    expect(
      workBoardUiSelectors.selectedWorkIds(useWorkBoardUiStore.getState()),
    ).toEqual(["work-1"]);
    expect(
      workBoardUiSelectors.isWorkSelected("work-1")(
        useWorkBoardUiStore.getState(),
      ),
    ).toBe(true);
  });

  it("resets workspace-bound UI state", () => {
    useWorkBoardUiStore.getState().toggleWorkSelection("work-1");
    useWorkBoardUiStore.getState().setBulkPanelOpen(true);

    useWorkBoardUiStore.getState().resetWorkBoardUi();

    expect(useWorkBoardUiStore.getState().selectedWorkIds).toEqual([]);
    expect(useWorkBoardUiStore.getState().bulkPanelOpen).toBe(false);
  });
});
