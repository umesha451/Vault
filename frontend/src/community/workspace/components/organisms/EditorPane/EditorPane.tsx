import { FC } from "react";

import SaveStatus from "~community/article/components/molecules/SaveStatus/SaveStatus";
import ArticleEditor from "~community/article/components/organisms/ArticleEditor/ArticleEditor";
import PieceComments from "~community/comment/components/organisms/PieceComments/PieceComments";
import Icon from "~community/common/components/atoms/Icon/Icon";
import IconButton from "~community/common/components/atoms/IconButton/IconButton";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import InspoPieceView from "~community/inspo/components/organisms/InspoPieceView/InspoPieceView";
import ReadabilityGrade from "~community/readability/components/molecules/ReadabilityGrade/ReadabilityGrade";
import EditorEmptyState from "~community/workspace/components/molecules/EditorEmptyState/EditorEmptyState";
import TabBar from "~community/workspace/components/organisms/TabBar/TabBar";
import { TabKind } from "~community/workspace/enums/TabKind";
import useActiveTab from "~community/workspace/hooks/useActiveTab";
import useCloseTab from "~community/workspace/hooks/useCloseTab";
import useInsertPiece from "~community/workspace/hooks/useInsertPiece";
import useToggleSidePanel from "~community/workspace/hooks/useToggleSidePanel";
import {
  WorkspaceTab,
  getTabKey
} from "~community/workspace/store/slices/tabsSlice";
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
  const insertPiece = useInsertPiece();
  const forgetTabs = useWorkspaceStore((state) => state.forgetTabs);
  const activeTab = useActiveTab();
  const isArticleTab = activeTab && activeTab.kind === TabKind.ARTICLE;

  const isSidePanelVisible = isSidePanelOpen && !isFocusMode;

  const handleFocusMode = (): void => {
    setFocusMode(!isFocusMode);
  };

  const renderTab = (tab: WorkspaceTab) => {
    const key = getTabKey(tab);
    if (tab.kind === TabKind.PIECE) {
      const articleId = tab.articleId;
      return (
        <InspoPieceView
          key={key}
          pieceId={tab.id}
          canInsert={Boolean(articleId)}
          onInsert={(piece) => articleId && insertPiece(piece, articleId)}
          onDelete={() =>
            forgetTabs(
              (item) => item.kind === TabKind.PIECE && item.id === tab.id
            )
          }
          onCloseTab={() => closeTab(key)}
          commentSection={
            <PieceComments pieceId={tab.id} projectId={tab.projectId} />
          }
        />
      );
    }
    return (
      <ArticleEditor
        key={key}
        articleId={tab.id}
        showComments={isCommentsOn}
        onCloseTab={() => closeTab(key)}
      />
    );
  };

  return (
    <main
      aria-label={translateText(["label"])}
      className="flex min-w-0 flex-[1_1_0] flex-col max-wide:basis-full"
    >
      {/* Tabs sit on the bottom line. When the pane is too narrow for tabs and tools
          side by side (phones, or 900-1100 px with both sidebars), the tools wrap onto
          a line above (flex-wrap-reverse) instead of squeezing the tabs away. */}
      <div className="flex min-h-[46px] flex-wrap-reverse items-start justify-end gap-x-0.5 border-b border-border bg-panel px-2">
        <div className="flex min-w-0 flex-[1_1_220px] items-end self-end">
          <TabBar />
        </div>
        <div className="flex flex-none items-center gap-0.5 py-1.5">
          {activeTab && isArticleTab && (
            <>
              <SaveStatus articleId={activeTab.id} />
              <ReadabilityGrade articleId={activeTab.id} />
            </>
          )}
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
        {activeTab ? renderTab(activeTab) : <EditorEmptyState />}
      </div>
    </main>
  );
};

export default EditorPane;
