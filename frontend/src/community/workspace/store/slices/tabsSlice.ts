import { StateCreator } from "zustand";

import { TabKind } from "~community/workspace/enums/TabKind";

export interface WorkspaceTab {
  kind: TabKind;
  id: number;
  projectId: number;
  /** For a piece tab: the article whose graph it was opened from. */
  articleId?: number;
}

export interface ClosedTab {
  tab: WorkspaceTab;
  /** Position the tab had, so reopening puts it back in place. */
  index: number;
}

export interface TabsSlice {
  tabs: WorkspaceTab[];
  activeTabKey: string | null;
  closedTabs: ClosedTab[];
  openTab: (tab: WorkspaceTab) => void;
  activateTab: (key: string) => void;
  closeTab: (key: string) => void;
  reopenLastClosedTab: () => void;
  /** Drops matching tabs from the open and closed lists (their item was deleted). */
  forgetTabs: (shouldForget: (tab: WorkspaceTab) => boolean) => void;
  /** Points matching tabs at another project; a piece tab loses the article it came from. */
  moveTabs: (
    shouldMove: (tab: WorkspaceTab) => boolean,
    projectId: number
  ) => void;
}

export const getTabKey = (tab: WorkspaceTab): string => `${tab.kind}:${tab.id}`;

const MAX_CLOSED_TABS = 20;

export const createTabsSlice: StateCreator<TabsSlice> = (set) => ({
  tabs: [],
  activeTabKey: null,
  closedTabs: [],

  openTab: (tab) =>
    set((state) => {
      const key = getTabKey(tab);
      const isOpen = state.tabs.some((item) => getTabKey(item) === key);
      return {
        tabs: isOpen ? state.tabs : [...state.tabs, tab],
        activeTabKey: key
      };
    }),

  activateTab: (key) => set({ activeTabKey: key }),

  closeTab: (key) =>
    set((state) => {
      const index = state.tabs.findIndex((item) => getTabKey(item) === key);
      if (index === -1) return state;

      const tabs = state.tabs.filter((_, position) => position !== index);
      const closedTabs = [
        ...state.closedTabs,
        { tab: state.tabs[index], index }
      ].slice(-MAX_CLOSED_TABS);

      if (state.activeTabKey !== key) return { tabs, closedTabs };

      // Closing the active tab activates its right neighbour, else its left one.
      const neighbour = tabs[Math.min(index, tabs.length - 1)];
      return {
        tabs,
        closedTabs,
        activeTabKey: neighbour ? getTabKey(neighbour) : null
      };
    }),

  reopenLastClosedTab: () =>
    set((state) => {
      const last = state.closedTabs[state.closedTabs.length - 1];
      if (!last) return state;

      const closedTabs = state.closedTabs.slice(0, -1);
      const key = getTabKey(last.tab);
      if (state.tabs.some((item) => getTabKey(item) === key)) {
        return { closedTabs, activeTabKey: key };
      }

      const index = Math.min(last.index, state.tabs.length);
      const tabs = [
        ...state.tabs.slice(0, index),
        last.tab,
        ...state.tabs.slice(index)
      ];
      return { tabs, closedTabs, activeTabKey: key };
    }),

  forgetTabs: (shouldForget) =>
    set((state) => {
      const activeIndex = state.tabs.findIndex(
        (item) => getTabKey(item) === state.activeTabKey
      );
      const tabs = state.tabs.filter((item) => !shouldForget(item));
      const closedTabs = state.closedTabs.filter(
        (closed) => !shouldForget(closed.tab)
      );
      const isActiveKept = tabs.some(
        (item) => getTabKey(item) === state.activeTabKey
      );
      if (isActiveKept) return { tabs, closedTabs };

      const neighbour =
        tabs[Math.min(Math.max(activeIndex, 0), tabs.length - 1)];
      return {
        tabs,
        closedTabs,
        activeTabKey: neighbour ? getTabKey(neighbour) : null
      };
    }),

  moveTabs: (shouldMove, projectId) =>
    set((state) => {
      const move = (tab: WorkspaceTab): WorkspaceTab =>
        shouldMove(tab) ? { kind: tab.kind, id: tab.id, projectId } : tab;
      return {
        tabs: state.tabs.map(move),
        closedTabs: state.closedTabs.map((closed) => ({
          tab: move(closed.tab),
          index: closed.index
        }))
      };
    })
});
