import { FC, KeyboardEvent, useEffect, useRef } from "react";

import Icon from "~community/common/components/atoms/Icon/Icon";
import IconButton from "~community/common/components/atoms/IconButton/IconButton";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import ArticleTab from "~community/workspace/components/molecules/ArticleTab/ArticleTab";
import PieceTab from "~community/workspace/components/molecules/PieceTab/PieceTab";
import { TabKind } from "~community/workspace/enums/TabKind";
import useCloseTab from "~community/workspace/hooks/useCloseTab";
import useNewArticle from "~community/workspace/hooks/useNewArticle";
import { getTabKey } from "~community/workspace/store/slices/tabsSlice";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

const TabBar: FC = () => {
  const translateText = useTranslator("workspaceModule", "editor");
  const tabs = useWorkspaceStore((state) => state.tabs);
  const activeTabKey = useWorkspaceStore((state) => state.activeTabKey);
  const activateTab = useWorkspaceStore((state) => state.activateTab);
  const selectProject = useWorkspaceStore((state) => state.selectProject);
  const closeTab = useCloseTab();
  const { createNewArticle } = useNewArticle();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // On narrow screens the strip scrolls; keep the active tab in view.
  useEffect(() => {
    const activeIndex = tabs.findIndex(
      (tab) => getTabKey(tab) === activeTabKey
    );
    const element = tabRefs.current[activeIndex];
    if (element)
      element.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [tabs, activeTabKey]);

  const focusTab = (index: number): void => {
    const tab = tabs[index];
    if (!tab) return;
    activateTab(getTabKey(tab));
    selectProject(tab.projectId);
    const element = tabRefs.current[index];
    if (element) element.focus();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ): void => {
    const last = tabs.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last
    };
    if (event.key in targets) {
      event.preventDefault();
      focusTab(targets[event.key]);
    } else if (event.key === "Delete") {
      event.preventDefault();
      closeTab(getTabKey(tabs[index]));
    }
  };

  return (
    <>
      <div
        role="tablist"
        aria-label={translateText(["openArticles"])}
        className="flex min-w-0 gap-0.5 overflow-x-auto"
      >
        {tabs.map((tab, index) => {
          const key = getTabKey(tab);
          const tabProps = {
            onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) =>
              handleKeyDown(event, index),
            tabRef: (element: HTMLButtonElement | null) => {
              tabRefs.current[index] = element;
            },
            isActive: key === activeTabKey,
            onActivate: () => {
              activateTab(key);
              selectProject(tab.projectId);
            },
            onClose: () => closeTab(key)
          };
          return tab.kind === TabKind.PIECE ? (
            <PieceTab key={key} pieceId={tab.id} {...tabProps} />
          ) : (
            <ArticleTab key={key} articleId={tab.id} {...tabProps} />
          );
        })}
      </div>
      <IconButton
        label={translateText(["newArticle"])}
        onClick={createNewArticle}
        className="mb-0.5"
      >
        <Icon name={IconName.PLUS} strokeWidth={2} />
      </IconButton>
    </>
  );
};

export default TabBar;
