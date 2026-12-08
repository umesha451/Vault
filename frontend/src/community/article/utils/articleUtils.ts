/**
 * Title to show for an article: its own, or the "Untitled article" label while empty.
 * Shared by the tab bar, the nav tree, toasts and dialogs.
 */
export const getArticleDisplayTitle = (
  title: string,
  untitledLabel: string
): string => (title.length > 0 ? title : untitledLabel);
