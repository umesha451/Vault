import { FC } from "react";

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

  return (
    <>
      <div
        role="tablist"
        aria-label={translateText(["openArticles"])}
        className="flex min-w-0 gap-0.5 overflow-x-auto"
      >
        {tabs.map((tab) => {
          const key = getTabKey(tab);
          const tabProps = {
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
