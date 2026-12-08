import { FC, KeyboardEvent, useRef } from "react";

import { useGetComments } from "~community/comment/api/CommentApi";
import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import { useGetInspoGraph } from "~community/inspo/api/InspoApi";
import ReadabilityPanel from "~community/readability/components/organisms/ReadabilityPanel/ReadabilityPanel";
import useReadabilityReport from "~community/readability/hooks/useReadabilityReport";
import SidePanelCommentsView from "~community/workspace/components/molecules/SidePanelCommentsView/SidePanelCommentsView";
import SidePanelInspoView from "~community/workspace/components/molecules/SidePanelInspoView/SidePanelInspoView";
import { SidePanelView } from "~community/workspace/enums/SidePanelView";
import { TabKind } from "~community/workspace/enums/TabKind";
import useActiveTab from "~community/workspace/hooks/useActiveTab";
import useInspoContext, {
  InspoContext
} from "~community/workspace/hooks/useInspoContext";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

interface ViewConfig {
  view: SidePanelView;
  icon: IconName;
  labelKey: string;
  emptyKey: string;
}

const VIEWS: ViewConfig[] = [
  {
    view: SidePanelView.READABILITY,
    icon: IconName.READABILITY,
    labelKey: "readability",
    emptyKey: "readabilityEmpty"
  },
  {
    view: SidePanelView.INSPO,
    icon: IconName.GRAPH,
    labelKey: "inspo",
    emptyKey: "inspoEmpty"
  },
  {
    view: SidePanelView.COMMENTS,
    icon: IconName.COMMENT,
    labelKey: "comments",
    emptyKey: "commentsEmpty"
  }
];

/** Number of pieces in the graph the Inspo view shows, or null without one. */
const useInspoPieceCount = (context: InspoContext | null): number | null => {
  const { data: graph } = useGetInspoGraph(context);
  return context && graph ? graph.nodes.length : null;
};

const SidePanel: FC = () => {
  const translateText = useTranslator("workspaceModule", "sidePanel");
  const sidePanelView = useWorkspaceStore((state) => state.sidePanelView);
  const setSidePanelView = useWorkspaceStore((state) => state.setSidePanelView);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const readabilityText = useTranslator("readabilityModule", "panel");
  const activeTab = useActiveTab();
  const isHighlightOn = useWorkspaceStore((state) => state.isHighlightOn);
  const activeArticleId =
    activeTab && activeTab.kind === TabKind.ARTICLE ? activeTab.id : null;
  const report = useReadabilityReport(activeArticleId);
  const grade = report && report.grade !== null ? report.grade : null;
  const inspoText = useTranslator("inspoModule", "panel");
  const inspoContext = useInspoContext();
  const pieceCount = useInspoPieceCount(inspoContext);
  const commentText = useTranslator("commentModule", "panel");
  const commentProjectId = activeTab ? activeTab.projectId : null;
  const { data: commentList } = useGetComments(commentProjectId);
  const openCommentCount = commentList ? commentList.comments.length : null;

  // The Readability tab shows the grade ("G8"), the Inspo tab the number of pieces.
  const getTabLabel = (item: ViewConfig): string => {
    if (item.view === SidePanelView.READABILITY && grade !== null) {
      return readabilityText(["tabAriaLabel"], { grade });
    }
    if (item.view === SidePanelView.INSPO && pieceCount !== null) {
      return inspoText(["tabLabel"], { count: pieceCount });
    }
    if (item.view === SidePanelView.COMMENTS && openCommentCount !== null) {
      return commentText(["tabLabel"], { count: openCommentCount });
    }
    return translateText([item.labelKey]);
  };

  const getTabBadge = (item: ViewConfig): string | null => {
    if (item.view === SidePanelView.READABILITY && grade !== null) {
      return readabilityText(["tabLabel"], { grade });
    }
    if (item.view === SidePanelView.INSPO && pieceCount !== null) {
      return String(pieceCount);
    }
    if (item.view === SidePanelView.COMMENTS && openCommentCount !== null) {
      return String(openCommentCount);
    }
    return null;
  };

  const renderView = () => {
    if (activeConfig.view === SidePanelView.READABILITY) {
      return (
        <ReadabilityPanel
          articleId={activeArticleId}
          isHighlightOn={isHighlightOn}
        />
      );
    }
    if (activeConfig.view === SidePanelView.INSPO && inspoContext) {
      return <SidePanelInspoView context={inspoContext} />;
    }
    if (activeConfig.view === SidePanelView.COMMENTS && commentProjectId) {
      return <SidePanelCommentsView projectId={commentProjectId} />;
    }
    return (
      <p className="m-0 flex flex-1 items-center justify-center p-6 text-center text-label text-text-faint">
        {translateText([activeConfig.emptyKey])}
      </p>
    );
  };

  const activeIndex = VIEWS.findIndex((item) => item.view === sidePanelView);
  const activeConfig = VIEWS[activeIndex];

  // Arrow keys move between tabs (WAI-ARIA tabs pattern with automatic activation).
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    if (!(event.key in steps)) return;
    event.preventDefault();
    const nextIndex =
      (activeIndex + steps[event.key] + VIEWS.length) % VIEWS.length;
    setSidePanelView(VIEWS[nextIndex].view);
    const nextTab = tabRefs.current[nextIndex];
    if (nextTab) nextTab.focus();
  };

  return (
    <aside
      aria-label={translateText(["label"])}
      className="flex min-w-0 flex-[0_0_340px] flex-col border-l border-border bg-panel max-wide:basis-full"
    >
      <div className="flex h-[50px] flex-none items-center gap-1.5 border-b border-border pr-2 pl-2.5">
        <div
          role="tablist"
          aria-label={translateText(["viewsLabel"])}
          className="flex flex-1 gap-0.5 rounded-[9px] border border-border-strong bg-bg p-[3px]"
        >
          {VIEWS.map((item, index) => {
            const isSelected = item.view === sidePanelView;
            return (
              <button
                key={item.view}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`side-panel-tab-${item.view}`}
                aria-selected={isSelected}
                aria-controls={`side-panel-view-${item.view}`}
                title={getTabLabel(item)}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSidePanelView(item.view)}
                onKeyDown={handleTabKeyDown}
                className={[
                  "flex h-[34px] flex-1 items-center justify-center gap-1.5 rounded-[7px] border-none text-caption",
                  isSelected
                    ? "bg-accent-bg text-text-strong"
                    : "bg-transparent text-text-muted hover:text-text"
                ].join(" ")}
              >
                <Icon name={item.icon} size={18} />
                {/* The name comes from this text, so the visible badge needs no aria-label. */}
                <span className="sr-only">{getTabLabel(item)}</span>
                {getTabBadge(item) && (
                  <span aria-hidden="true">{getTabBadge(item)}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`side-panel-view-${activeConfig.view}`}
        aria-labelledby={`side-panel-tab-${activeConfig.view}`}
        className="flex min-h-0 flex-[1_1_0] flex-col max-wide:min-h-80 max-wide:flex-auto"
      >
        {renderView()}
      </div>
    </aside>
  );
};

export default SidePanel;
