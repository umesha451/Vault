import { FC, KeyboardEvent, useRef } from "react";

import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import ReadabilityPanel from "~community/readability/components/organisms/ReadabilityPanel/ReadabilityPanel";
import useReadabilityReport from "~community/readability/hooks/useReadabilityReport";
import { SidePanelView } from "~community/workspace/enums/SidePanelView";
import { TabKind } from "~community/workspace/enums/TabKind";
import useActiveTab from "~community/workspace/hooks/useActiveTab";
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

  // The Readability tab shows the grade ("G8") once an article has text.
  const getTabLabel = (item: ViewConfig): string =>
    item.view === SidePanelView.READABILITY && grade !== null
      ? readabilityText(["tabAriaLabel"], { grade })
      : translateText([item.labelKey]);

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
                aria-label={getTabLabel(item)}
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
                {item.view === SidePanelView.READABILITY && grade !== null && (
                  <span aria-hidden="true">
                    {readabilityText(["tabLabel"], { grade })}
                  </span>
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
        className="flex min-h-0 flex-[1_1_0] flex-col"
      >
        {activeConfig.view === SidePanelView.READABILITY ? (
          <ReadabilityPanel
            articleId={activeArticleId}
            isHighlightOn={isHighlightOn}
          />
        ) : (
          <p className="m-0 flex flex-1 items-center justify-center p-6 text-center text-label text-text-faint">
            {translateText([activeConfig.emptyKey])}
          </p>
        )}
      </div>
    </aside>
  );
};

export default SidePanel;
