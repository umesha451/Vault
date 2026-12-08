import { Editor, Extension } from "@tiptap/core";
import { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { EditorState, Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

import { CommentWidget } from "~community/comment/types/CommentTypes";

export interface CommentWidgetSettings {
  /** Unresolved comments; marks of other comments are left unstyled. */
  openIds: number[];
  openThreadId: number | null;
  isVisible: boolean;
}

export interface CommentWidgetsOptions {
  /** Widget host elements by key, shared with the React side that renders into them. */
  elements: Map<string, HTMLElement>;
}

interface PluginState {
  settings: CommentWidgetSettings;
  decorations: DecorationSet;
  widgets: CommentWidget[];
}

const INITIAL_SETTINGS: CommentWidgetSettings = {
  openIds: [],
  openThreadId: null,
  isVisible: true
};

export const commentWidgetsKey = new PluginKey<PluginState>("commentWidgets");

const getHost = (
  elements: Map<string, HTMLElement>,
  key: string,
  tagName: "span" | "div"
): HTMLElement => {
  const existing = elements.get(key);
  if (existing) return existing;
  const host = document.createElement(tagName);
  host.className =
    tagName === "span" ? "comment-bubble-host" : "comment-thread-host";
  host.contentEditable = "false";
  elements.set(key, host);
  return host;
};

const buildState = (
  doc: ProseMirrorNode,
  settings: CommentWidgetSettings,
  elements: Map<string, HTMLElement>
): PluginState => {
  if (!settings.isVisible) {
    return { settings, decorations: DecorationSet.empty, widgets: [] };
  }
  const open = new Set(settings.openIds);
  const decorations: Decoration[] = [];
  const widgets: CommentWidget[] = [];
  let isThreadPlaced = false;
  const widgetSpec = (key: string) => ({
    key,
    side: 1,
    ignoreSelection: true,
    stopEvent: () => true
  });

  doc.descendants((node, pos) => {
    if (!node.isTextblock) return true;
    const idsInBlock: number[] = [];

    node.forEach((child, offset) => {
      const from = pos + 1 + offset;
      child.marks
        .filter((mark) => mark.type.name === "comment")
        .forEach((mark) => {
          const id = mark.attrs.commentId as number;
          if (!open.has(id)) return;
          decorations.push(
            Decoration.inline(from, from + child.nodeSize, { class: "cm-open" })
          );
          if (!idsInBlock.includes(id)) idsInBlock.push(id);
        });
    });

    // A bubble per comment, at the end of the paragraph (stacked in the margin).
    idsInBlock.forEach((id, index) => {
      const key = `bubble-${id}`;
      decorations.push(
        Decoration.widget(
          pos + node.nodeSize - 1,
          () => getHost(elements, key, "span"),
          widgetSpec(key)
        )
      );
      widgets.push({ key, kind: "BUBBLE", commentId: id, index });
    });

    // The open thread goes right after the paragraph and pushes the text down.
    const threadId = settings.openThreadId;
    if (threadId !== null && !isThreadPlaced && idsInBlock.includes(threadId)) {
      const key = `thread-${threadId}`;
      decorations.push(
        Decoration.widget(
          pos + node.nodeSize,
          () => getHost(elements, key, "div"),
          widgetSpec(key)
        )
      );
      widgets.push({ key, kind: "THREAD", commentId: threadId, index: 0 });
      isThreadPlaced = true;
    }
    return false;
  });

  return {
    settings,
    decorations: DecorationSet.create(doc, decorations),
    widgets
  };
};

/** Comment styling, bubbles and the inline thread, driven by settings from React. */
const CommentWidgets = Extension.create<CommentWidgetsOptions>({
  name: "commentWidgets",

  addOptions() {
    return { elements: new Map() };
  },

  addProseMirrorPlugins() {
    const { elements } = this.options;
    return [
      new Plugin<PluginState>({
        key: commentWidgetsKey,
        state: {
          init: (_, { doc }) => buildState(doc, INITIAL_SETTINGS, elements),
          apply: (transaction, value) => {
            const settings = transaction.getMeta(
              commentWidgetsKey
            ) as CommentWidgetSettings | null;
            if (settings)
              return buildState(transaction.doc, settings, elements);
            return transaction.docChanged
              ? buildState(transaction.doc, value.settings, elements)
              : value;
          }
        },
        props: {
          decorations: (state) => {
            const pluginState = commentWidgetsKey.getState(state);
            return pluginState && pluginState.decorations;
          }
        }
      })
    ];
  }
});

export const getCommentWidgets = (state: EditorState): CommentWidget[] => {
  const pluginState = commentWidgetsKey.getState(state);
  return pluginState ? pluginState.widgets : [];
};

export const applyCommentWidgetSettings = (
  editor: Editor,
  settings: CommentWidgetSettings
): void => {
  editor.view.dispatch(editor.state.tr.setMeta(commentWidgetsKey, settings));
};

export default CommentWidgets;
