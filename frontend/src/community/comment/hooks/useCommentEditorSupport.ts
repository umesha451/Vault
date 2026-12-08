import { useState } from "react";

import { AnyExtension } from "@tiptap/core";

import CommentMark from "~community/comment/extensions/CommentMark";
import CommentWidgets from "~community/comment/extensions/CommentWidgets";

interface CommentEditorSupport {
  /** Add to the editor's extensions. */
  extensions: AnyExtension[];
  /** Pass to ArticleComments, which renders into the widget hosts. */
  elements: Map<string, HTMLElement>;
}

/** What an editor needs for comments: the mark, the widgets, and their shared hosts. */
const useCommentEditorSupport = (): CommentEditorSupport => {
  const [support] = useState<CommentEditorSupport>(() => {
    const elements = new Map<string, HTMLElement>();
    return {
      elements,
      extensions: [CommentMark, CommentWidgets.configure({ elements })]
    };
  });
  return support;
};

export default useCommentEditorSupport;
