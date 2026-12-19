import { LinkOptions } from "@tiptap/extension-link";

/** Wait this long after the last keystroke before saving. */
export const AUTOSAVE_DELAY_MS = 1000;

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
