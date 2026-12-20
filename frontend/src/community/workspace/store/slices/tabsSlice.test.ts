import { create } from "zustand";

import { TabKind } from "~community/workspace/enums/TabKind";
import {
  TabsSlice,
  WorkspaceTab,
  createTabsSlice,
  getTabKey
} from "~community/workspace/store/slices/tabsSlice";

const tab = (id: number): WorkspaceTab => ({
  kind: TabKind.ARTICLE,
  id,
  projectId: 1
});

const createStore = () => create<TabsSlice>()(createTabsSlice);

const keys = (state: TabsSlice): string[] => state.tabs.map(getTabKey);

describe("tabsSlice", () => {
  it("opens a tab once and activates it", () => {
    const store = createStore();
    store.getState().openTab(tab(1));
    store.getState().openTab(tab(2));
    store.getState().openTab(tab(1));

    expect(keys(store.getState())).toEqual(["ARTICLE:1", "ARTICLE:2"]);
    expect(store.getState().activeTabKey).toBe("ARTICLE:1");
  });

  it("closing the active tab activates the right neighbour, else the left", () => {
    const store = createStore();
    [1, 2, 3].forEach((id) => store.getState().openTab(tab(id)));
    store.getState().activateTab("ARTICLE:2");

    store.getState().closeTab("ARTICLE:2");
    expect(store.getState().activeTabKey).toBe("ARTICLE:3");

    store.getState().closeTab("ARTICLE:3");
    expect(store.getState().activeTabKey).toBe("ARTICLE:1");

    store.getState().closeTab("ARTICLE:1");
    expect(store.getState().activeTabKey).toBeNull();
  });

  it("closing an inactive tab keeps the active one", () => {
    const store = createStore();
    [1, 2].forEach((id) => store.getState().openTab(tab(id)));

    store.getState().closeTab("ARTICLE:1");
    expect(store.getState().activeTabKey).toBe("ARTICLE:2");
  });

  it("reopens the last closed tab in its original position", () => {
    const store = createStore();
    [1, 2, 3].forEach((id) => store.getState().openTab(tab(id)));

    store.getState().closeTab("ARTICLE:2");
    store.getState().reopenLastClosedTab();

    expect(keys(store.getState())).toEqual([
      "ARTICLE:1",
      "ARTICLE:2",
      "ARTICLE:3"
    ]);
    expect(store.getState().activeTabKey).toBe("ARTICLE:2");
    expect(store.getState().closedTabs).toHaveLength(0);
  });

  it("reopens tabs in reverse closing order and clamps the position", () => {
    const store = createStore();
    [1, 2, 3].forEach((id) => store.getState().openTab(tab(id)));

    store.getState().closeTab("ARTICLE:3");
    store.getState().closeTab("ARTICLE:1");
    store.getState().reopenLastClosedTab();
    store.getState().reopenLastClosedTab();

    expect(keys(store.getState())).toEqual([
      "ARTICLE:1",
      "ARTICLE:2",
      "ARTICLE:3"
    ]);
  });

  it("forgets deleted tabs from open and closed lists and moves the active tab", () => {
    const store = createStore();
    store.getState().openTab({ kind: TabKind.ARTICLE, id: 1, projectId: 1 });
    store.getState().openTab({ kind: TabKind.ARTICLE, id: 2, projectId: 2 });
    store.getState().openTab({ kind: TabKind.ARTICLE, id: 3, projectId: 2 });
    store.getState().openTab({ kind: TabKind.ARTICLE, id: 4, projectId: 1 });
    store.getState().closeTab("ARTICLE:4");
    store.getState().activateTab("ARTICLE:2");

    store.getState().forgetTabs((item) => item.projectId === 2);

    expect(keys(store.getState())).toEqual(["ARTICLE:1"]);
    expect(store.getState().activeTabKey).toBe("ARTICLE:1");
    expect(store.getState().closedTabs).toHaveLength(1);

    store.getState().forgetTabs((item) => item.projectId === 1);
    expect(store.getState().tabs).toHaveLength(0);
    expect(store.getState().closedTabs).toHaveLength(0);
    expect(store.getState().activeTabKey).toBeNull();
  });

  it("moves a piece tab to another project, open or closed, and drops its article", () => {
    const store = createStore();
    const piece: WorkspaceTab = {
      kind: TabKind.PIECE,
      id: 7,
      projectId: 1,
      articleId: 3
    };
    store.getState().openTab(tab(1));
    store.getState().openTab(piece);
    store.getState().closeTab("PIECE:7");
    store.getState().reopenLastClosedTab();
    store.getState().closeTab("PIECE:7");
    store.getState().openTab(piece);

    store.getState().moveTabs((item) => item.kind === TabKind.PIECE, 2);

    expect(store.getState().tabs).toEqual([
      tab(1),
      { kind: TabKind.PIECE, id: 7, projectId: 2 }
    ]);
    expect(store.getState().closedTabs[0].tab).toEqual({
      kind: TabKind.PIECE,
      id: 7,
      projectId: 2
    });
    expect(store.getState().activeTabKey).toBe("PIECE:7");
  });

  it("does nothing when there is no closed tab", () => {
    const store = createStore();
    store.getState().openTab(tab(1));
    store.getState().reopenLastClosedTab();

    expect(keys(store.getState())).toEqual(["ARTICLE:1"]);
  });
});
