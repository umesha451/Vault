import { LinkOptions } from "@tiptap/extension-link";

/** Wait this long after the last keystroke before saving. */
export const AUTOSAVE_DELAY_MS = 1000;
/** The local draft is written at most this long after a keystroke (PRD: ≤ 2 s may be lost). */
export const DRAFT_WRITE_INTERVAL_MS = 300;
/** A failed save is retried after this long, and again when the browser is back online. */
export const AUTOSAVE_RETRY_MS = 5000;
/**
 * An autosave request that has not answered by then counts as failed, so a dropped
 * connection cannot hold the queue forever; it is retried like any failed save.
 */
export const AUTOSAVE_TIMEOUT_MS = 10000;
/** localStorage key of the draft cache. */
export const ARTICLE_DRAFT_STORAGE_KEY = "vault-article-drafts";

/** How often "Saved · 2 min ago" is refreshed. */
export const SAVE_STATUS_REFRESH_MS = 30000;

/** Below this age the status says "just now". */
export const JUST_NOW_SECONDS = 60;

/**
 * Links in articles: clicking edits rather than navigates, pasted and typed URLs become links,
 * and rendered links open in a new tab without access to Vault (rel="noopener noreferrer").
 * Only web and mail links are kept: javascript:, data: and other schemes are dropped.
 */
export const ARTICLE_LINK_OPTIONS: Partial<LinkOptions> = {
  openOnClick: false,
  autolink: true,
  linkOnPaste: true,
  defaultProtocol: "https",
  HTMLAttributes: {
    rel: "noopener noreferrer nofollow",
    target: "_blank"
  },
  isAllowedUri: (url, context) =>
    context.defaultValidate(url) && /^(https?:\/\/|mailto:)/i.test(url)
};
