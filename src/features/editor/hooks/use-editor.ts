import { useEditorStore } from "@/features/editor/store/use-editor-store";
import { Id } from "../../../../convex/_generated/dataModel";
import { useCallback } from "react";

export const useEditor = (projectId: Id<"projects">) => {
  const store = useEditorStore();
  const tabstate = useEditorStore((state) => state.getTabState(projectId));

  const openFile = useCallback(
    (fileId: Id<"files">, options: { pinned: boolean }) => {
      store.openFile(projectId, fileId, options);
    },
    [store, projectId],
  );

  const closeTab = useCallback(
    (fileId: Id<"files">) => {
      store.closeTab(projectId, fileId);
    },
    [store, projectId],
  );

  const closeAllTab = useCallback(() => {
    store.closeAllTab(projectId);
  }, [store, projectId]);

  const setActiveTab = useCallback(
    (fileId: Id<"files">) => {
      store.setActiveTab(projectId, fileId);
    },
    [store, projectId],
  );

  return {
    openTabs: tabstate.openTabs,
    activeTabId: tabstate.activeTabId,
    previewTabId: tabstate.previewTabId,
    openFile,
    closeTab,
    closeAllTab,
    setActiveTab,
  };
};
