import { FC } from "react";

import SaveStatus from "~community/article/components/molecules/SaveStatus/SaveStatus";
import ArticleEditor from "~community/article/components/organisms/ArticleEditor/ArticleEditor";
import Icon from "~community/common/components/atoms/Icon/Icon";
import IconButton from "~community/common/components/atoms/IconButton/IconButton";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import ReadabilityGrade from "~community/readability/components/molecules/ReadabilityGrade/ReadabilityGrade";
import EditorEmptyState from "~community/workspace/components/molecules/EditorEmptyState/EditorEmptyState";
import TabBar from "~community/workspace/components/organisms/TabBar/TabBar";
import useActiveTab from "~community/workspace/hooks/useActiveTab";
import useCloseTab from "~community/workspace/hooks/useCloseTab";
import useToggleSidePanel from "~community/workspace/hooks/useToggleSidePanel";
import { getTabKey } from "~community/workspace/store/slices/tabsSlice";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

const EditorPane: FC = () => {
  const translateText = useTranslator("workspaceModule", "editor");
  const isHighlightOn = useWorkspaceStore((state) => state.isHighlightOn);
  const isCommentsOn = useWorkspaceStore((state) => state.isCommentsOn);
  const isFocusMode = useWorkspaceStore((state) => state.isFocusMode);
  const isSidePanelOpen = useWorkspaceStore((state) => state.isSidePanelOpen);
  const toggleHighlight = useWorkspaceStore((state) => state.toggleHighlight);
  const toggleComments = useWorkspaceStore((state) => state.toggleComments);
  const setFocusMode = useWorkspaceStore((state) => state.setFocusMode);
  const toggleSidePanel = useToggleSidePanel();
  const closeTab = useCloseTab();
  const activeTab = useActiveTab();

  const isSidePanelVisible = isSidePanelOpen && !isFocusMode;

  const handleFocusMode = (): void => {
    setFocusMode(!isFocusMode);
  };

  return (
    <section
      aria-label={translateText(["label"])}
      className="flex min-w-0 flex-[1_1_0] flex-col max-wide:basis-full"
    >
      <div className="flex h-[46px] items-end gap-0.5 border-b border-border bg-panel px-2">
        <TabBar />
        <div className="flex-1" />
        {activeTab && (
          <>
            <SaveStatus articleId={activeTab.id} />
            <ReadabilityGrade articleId={activeTab.id} />
          </>
        )}
        <div className="mb-1.5 flex items-center gap-0.5">
          <IconButton
            label={translateText([
              isHighlightOn ? "highlightsOn" : "highlightsOff"
            ])}
            onClick={toggleHighlight}
            isPressed={isHighlightOn}
          >
            <Icon name={IconName.HIGHLIGHTER} size={17} />
          </IconButton>
          <IconButton
            label={translateText([isCommentsOn ? "commentsOn" : "commentsOff"])}
            onClick={toggleComments}
            isPressed={isCommentsOn}
          >
            <Icon name={IconName.COMMENT} strokeWidth={2} />
          </IconButton>
          <span
            aria-hidden="true"
            className="mx-1.5 h-[18px] w-px bg-divider"
          />
          <IconButton
            label={translateText([
              isFocusMode ? "exitFocusMode" : "enterFocusMode"
            ])}
            onClick={handleFocusMode}
          >
            <Icon
              name={isFocusMode ? IconName.MINIMIZE : IconName.MAXIMIZE}
              size={15}
              strokeWidth={2}
            />
          </IconButton>
          <IconButton
            label={translateText([
              isSidePanelVisible ? "hideSidePanel" : "showSidePanel"
            ])}
            onClick={toggleSidePanel}
            isPressed={isSidePanelVisible}
          >
            <Icon name={IconName.SIDEBAR_RIGHT} size={17} />
          </IconButton>
        </div>
      </div>

      <div
        className={[
          "min-h-0 flex-[1_1_0] overflow-y-auto max-wide:flex-auto",
          isHighlightOn ? "" : "highlights-off"
        ].join(" ")}
      >
        {activeTab ? (
          <ArticleEditor
            key={getTabKey(activeTab)}
            articleId={activeTab.id}
            onCloseTab={() => closeTab(getTabKey(activeTab))}
          />
        ) : (
          <EditorEmptyState />
        )}
      </div>
    </section>
  );
};

export default EditorPane;
