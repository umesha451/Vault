import { DateTime } from "luxon";

import { DraftResolution } from "~community/article/enums/DraftResolution";
import {
  Article,
  ArticleDraft,
  UpdateArticlePayload
} from "~community/article/types/ArticleTypes";

/**
 * Title to show for an article: its own, or the "Untitled article" label while empty.
 * Shared by the tab bar, the nav tree, toasts and dialogs.
 */
export const getArticleDisplayTitle = (
  title: string,
  untitledLabel: string
): string => (title.length > 0 ? title : untitledLabel);

/** Deep equality for JSON values; object key order is ignored (the database reorders keys). */
export const isSameJson = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return (
      a.length === b.length && a.every((item, i) => isSameJson(item, b[i]))
    );
  }
  if (
    typeof a === "object" &&
    typeof b === "object" &&
    a !== null &&
    b !== null &&
    !Array.isArray(a) &&
    !Array.isArray(b)
  ) {
    const aEntries = Object.entries(a);
    const bRecord = b as Record<string, unknown>;
    return (
      aEntries.length === Object.keys(b).length &&
      aEntries.every(
        ([key, value]) => key in bRecord && isSameJson(value, bRecord[key])
      )
    );
  }
  return false;
};

/**
 * Whether a local draft should be put back into its article when it opens: only when it
 * differs from the saved article, and without asking only when the article has not been
 * saved elsewhere since the draft began.
 */
export const resolveArticleDraft = (
  article: Article,
  draft: ArticleDraft | null
): DraftResolution => {
  if (!draft) return DraftResolution.NONE;
  const isTitleChanged = "title" in draft && draft.title !== article.title;
  const isContentChanged =
    "contentJson" in draft &&
    !isSameJson(draft.contentJson, article.contentJson);
  if (!isTitleChanged && !isContentChanged) return DraftResolution.NONE;
  const savedAt = DateTime.fromISO(article.updatedAt);
  const draftBase = DateTime.fromISO(draft.baseUpdatedAt);
  return savedAt.isValid && draftBase.isValid && savedAt > draftBase
    ? DraftResolution.CONFLICT
    : DraftResolution.RESTORE;
};

/** The fields a draft holds, as an autosave payload. */
export const getDraftChanges = (draft: ArticleDraft): UpdateArticlePayload => ({
  ...("title" in draft && { title: draft.title }),
  ...("contentJson" in draft && { contentJson: draft.contentJson })
});

const ALLOWED_LINK = /^(https?:\/\/|mailto:)\S+$/i;
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/**
 * The href to store for what the writer typed in the link field: web and mail links only.
 * "example.com/page" becomes "https://example.com/page"; any other scheme (javascript:, data:,
 * file:…) gives null, so it is never stored.
 */
export const toSafeLinkHref = (value: string): string | null => {
  const trimmed = value.trim();
  if (/\s/.test(trimmed) || trimmed.length === 0) return null;
  const href = HAS_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;
  return ALLOWED_LINK.test(href) ? href : null;
};
