/**
 * Title to show for an article: its own, or the "Untitled article" label while empty.
 * Shared by the tab bar, the nav tree, toasts and dialogs.
 */
export const getArticleDisplayTitle = (
  title: string,
  untitledLabel: string
): string => (title.length > 0 ? title : untitledLabel);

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
