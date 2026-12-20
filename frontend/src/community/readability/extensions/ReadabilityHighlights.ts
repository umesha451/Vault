import { Extension } from "@tiptap/core";
import { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

import { READABILITY_REPORT_DELAY_MS } from "~community/readability/constants/readabilityConstants";
import {
  IssueKind,
  ReadabilityReport,
  TextBlock
} from "~community/readability/types/ReadabilityTypes";
import { analyzeReadability } from "~community/readability/utils/readabilityEngine";

export interface ReadabilityHighlightsOptions {
  /** Receives the report on load and shortly after each edit. */
  onReport: (report: ReadabilityReport) => void;
  reportDelayMs: number;
}

interface PluginState {
  report: ReadabilityReport;
  decorations: DecorationSet;
}

const HIGHLIGHT_CLASS: Record<IssueKind, string> = {
  [IssueKind.VERY_HARD]: "hl-red",
  [IssueKind.HARD]: "hl-yellow",
  [IssueKind.SIMPLER_WORD]: "hl-purple",
  [IssueKind.ADVERB]: "hl-blue",
  [IssueKind.PASSIVE]: "hl-passive"
};

// Leaf nodes (e.g. hard breaks) become one placeholder character, so text offsets
// line up with document positions.
const LEAF_PLACEHOLDER = "￼";

const getTextBlocks = (doc: ProseMirrorNode): TextBlock[] => {
  const blocks: TextBlock[] = [];
  doc.descendants((node, pos) => {
    if (!node.isTextblock) return true;
    blocks.push({
      text: node.textBetween(0, node.content.size, "", LEAF_PLACEHOLDER),
      pos: pos + 1
    });
    return false;
  });
  return blocks;
};

const buildState = (doc: ProseMirrorNode): PluginState => {
  const { report, highlights } = analyzeReadability(getTextBlocks(doc));
  const decorations = DecorationSet.create(
    doc,
    highlights.map((highlight) =>
      Decoration.inline(highlight.from, highlight.to, {
        class: HIGHLIGHT_CLASS[highlight.kind]
      })
    )
  );
  return { report, decorations };
};

const readabilityPluginKey = new PluginKey<PluginState>(
  "readabilityHighlights"
);

/** Hemingway-style highlights in the article body, plus the report for the panel. */
const ReadabilityHighlights = Extension.create<ReadabilityHighlightsOptions>({
  name: "readabilityHighlights",

  addOptions() {
    return { onReport: () => {}, reportDelayMs: READABILITY_REPORT_DELAY_MS };
  },

  addProseMirrorPlugins() {
    const { onReport, reportDelayMs } = this.options;

    return [
      new Plugin<PluginState>({
        key: readabilityPluginKey,
        state: {
          init: (_, { doc }) => buildState(doc),
          apply: (transaction, value) =>
            transaction.docChanged ? buildState(transaction.doc) : value
        },
        props: {
          decorations: (state) => {
            const pluginState = readabilityPluginKey.getState(state);
            return pluginState && pluginState.decorations;
          }
        },
        view: (editorView) => {
          const initial = readabilityPluginKey.getState(editorView.state);
          if (initial) onReport(initial.report);
          let timer: ReturnType<typeof setTimeout> | null = null;

          return {
            update: (view, previousState) => {
              if (view.state.doc === previousState.doc) return;
              if (timer) clearTimeout(timer);
              timer = setTimeout(() => {
                const current = readabilityPluginKey.getState(view.state);
                if (current) onReport(current.report);
              }, reportDelayMs);
            },
            destroy: () => {
              if (timer) clearTimeout(timer);
            }
          };
        }
      })
    ];
  }
});

export default ReadabilityHighlights;
