import {
  ChangeEvent,
  FC,
  KeyboardEvent,
  useLayoutEffect,
  useRef,
  useState
} from "react";

import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { useGetArticle } from "~community/article/api/ArticleApi";
import useArticleAutosave from "~community/article/hooks/useArticleAutosave";
import { Article } from "~community/article/types/ArticleTypes";
import useTranslator from "~community/common/hooks/useTranslator";
import ReadabilityHighlights from "~community/readability/extensions/ReadabilityHighlights";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

interface Props {
  articleId: number;
  onCloseTab: () => void;
}

interface EditorBodyProps {
  article: Article;
}

/** Title + TipTap body. Created once per article, so autosave never resets it. */
const ArticleEditorBody: FC<EditorBodyProps> = ({ article }) => {
  const translateText = useTranslator("articleModule", "editor");
  const [title, setTitle] = useState(article.title);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const { scheduleSave } = useArticleAutosave(article.id);
  const setReadabilityReport = useWorkspaceStore(
    (state) => state.setReadabilityReport
  );
  const isNewArticle = article.title.length === 0 && !article.contentJson;

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: translateText(["bodyPlaceholder"])
      }),
      ReadabilityHighlights.configure({
        onReport: (report) => setReadabilityReport(article.id, report)
      })
    ],
    content: article.contentJson,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": translateText(["bodyLabel"]),
        class: "article-body"
      }
    },
    onUpdate: ({ editor: updated }) =>
      scheduleSave({ contentJson: updated.getJSON() })
  });

  // Grow the title field with its text.
  useLayoutEffect(() => {
    const field = titleRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  }, [title]);

  const handleTitleChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    const value = event.target.value.replace(/\n/g, " ");
    setTitle(value);
    scheduleSave({ title: value });
  };

  const handleTitleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ): void => {
    if (event.key === "Enter" && editor) {
      event.preventDefault();
      // Focus synchronously (commands.focus waits a frame), so the next keystroke
      // already lands in the body.
      editor.view.focus();
      editor.commands.setTextSelection(1);
    }
  };

  return (
    <article className="mx-auto flex max-w-[680px] flex-col gap-3.5 px-8 pt-11 pb-20">
      <label htmlFor={`article-title-${article.id}`} className="sr-only">
        {translateText(["titleLabel"])}
      </label>
      <textarea
        id={`article-title-${article.id}`}
        ref={titleRef}
        rows={1}
        value={title}
        autoFocus={isNewArticle}
        onChange={handleTitleChange}
        onKeyDown={handleTitleKeyDown}
        placeholder={translateText(["titlePlaceholder"])}
        className="resize-none overflow-hidden border-none bg-transparent p-0 font-serif text-display leading-[1.2] font-semibold text-text-strong outline-none placeholder:text-text-faint focus-visible:outline-none"
      />
      <EditorContent editor={editor} />
    </article>
  );
};

const ArticleEditor: FC<Props> = ({ articleId, onCloseTab }) => {
  const translateText = useTranslator("articleModule", "editor");
  const { data: article, isError } = useGetArticle(articleId);

  if (isError) {
    return (
      <div className="flex h-full min-h-80 flex-col items-center justify-center gap-3.5 p-6 text-center">
        <p className="m-0 text-body text-text-muted">
          {translateText(["loadFailed"])}
        </p>
        <button
          type="button"
          onClick={onCloseTab}
          className="min-h-[38px] rounded-[10px] border border-divider bg-transparent px-3.5 text-label text-text-soft"
        >
          {translateText(["closeTab"])}
        </button>
      </div>
    );
  }

  if (!article) return null;

  return <ArticleEditorBody article={article} />;
};

export default ArticleEditor;
