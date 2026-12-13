import { fireEvent, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { useWorkspaceStore } from "../store/workspaceStore";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts";

describe("useKeyboardShortcuts", () => {
  const { handleSave, handleSaveAs } = useWorkspaceStore.getState();

  afterEach(() => {
    useWorkspaceStore.setState({ handleSave, handleSaveAs });
  });

  test.each(["ctrlKey", "metaKey"] as const)("usa %s+Shift+S para salvar como", (modifier) => {
    const save = vi.fn();
    const saveAs = vi.fn();
    useWorkspaceStore.setState({ handleSave: save, handleSaveAs: saveAs });
    renderHook(() => useKeyboardShortcuts());

    fireEvent.keyDown(window, { key: "S", shiftKey: true, [modifier]: true });

    expect(saveAs).toHaveBeenCalledOnce();
    expect(save).not.toHaveBeenCalled();
  });

  test.each(["ctrlKey", "metaKey"] as const)("usa %s+S para salvar", (modifier) => {
    const save = vi.fn();
    const saveAs = vi.fn();
    useWorkspaceStore.setState({ handleSave: save, handleSaveAs: saveAs });
    renderHook(() => useKeyboardShortcuts());

    fireEvent.keyDown(window, { key: "s", [modifier]: true });

    expect(save).toHaveBeenCalledOnce();
    expect(saveAs).not.toHaveBeenCalled();
  });
});
