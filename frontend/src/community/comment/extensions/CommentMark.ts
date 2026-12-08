import { Mark } from "@tiptap/core";

/**
 * Anchors a comment to a passage: the comment id lives in the document, so the anchor
 * moves with the text as it is edited and is saved with the article.
 */
const CommentMark = Mark.create({
  name: "comment",
  inclusive: false,
  // Passages may carry several comments.
  excludes: "",

  addAttributes() {
    return {
      commentId: {
        default: null,
        parseHTML: (element) => Number(element.getAttribute("data-comment-id")),
        renderHTML: (attributes) => ({
          "data-comment-id": attributes.commentId
        })
      }
    };
  },

  parseHTML() {
    return [{ tag: "span[data-comment-id]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["span", HTMLAttributes, 0];
  }
});

export default CommentMark;
