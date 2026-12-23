import { FC, ReactNode } from "react";

import { IconName } from "~community/common/enums/IconName";

interface Props {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}

/** Stroke icons from the B2 design. Decorative: label the button, not the icon. */
const ICON_PATHS: Record<IconName, ReactNode> = {
  [IconName.LOGO]: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="12" cy="12" r="3.5" />
    </>
  ),
  [IconName.SIDEBAR_LEFT]: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18" />
    </>
  ),
  [IconName.SIDEBAR_RIGHT]: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M15 3v18" />
    </>
  ),
  [IconName.PLUS]: <path d="M12 5v14M5 12h14" />,
  [IconName.CLOSE]: <path d="M18 6 6 18M6 6l12 12" />,
  [IconName.CHECK]: <path d="M20 6 9 17l-5-5" />,
  [IconName.HIGHLIGHTER]: (
    <>
      <path d="m9 11-6 6v3h9l3-3" />
      <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />
    </>
  ),
  [IconName.COMMENT]: (
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  ),
  [IconName.MAXIMIZE]: <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />,
  [IconName.MINIMIZE]: <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />,
  [IconName.READABILITY]: (
    <>
      <path d="M4 19h16" />
      <path d="M6 16V11M10 16V7M14 16v-4M18 16V5" />
    </>
  ),
  [IconName.GRAPH]: (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="7" r="2.5" />
      <circle cx="12" cy="18" r="2.5" />
      <path d="M8.3 7 15.6 7M7.3 8.2l3.5 7.6M16.9 9.3l-3.6 6.6" />
    </>
  ),
  [IconName.SUN]: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  [IconName.MOON]: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  [IconName.CHEVRON_RIGHT]: <path d="m9 18 6-6-6-6" />,
  [IconName.CHEVRON_DOWN]: <path d="m6 9 6 6 6-6" />,
  [IconName.HEADING]: <path d="M6 4v16M18 4v16M6 12h12" />,
  [IconName.BOLD]: (
    <path d="M7 4h6.5a4 4 0 0 1 0 8H7zM7 12h7.5a4 4 0 0 1 0 8H7z" />
  ),
  [IconName.ITALIC]: <path d="M19 4h-9M14 20H5M15 4 9 20" />,
  [IconName.LINK]: (
    <>
      <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
      <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
    </>
  ),
  [IconName.LIST_BULLETED]: (
    <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
  ),
  [IconName.LIST_NUMBERED]: (
    <path d="M10 6h10M10 12h10M10 18h10M4 4.5h1.5V9M4 9h3M4 14.5c.5-.6 1.2-.9 2-.7.9.3 1 1.4.3 2L4 18.5h3" />
  ),
  [IconName.QUOTE]: (
    <path d="M7 7H4v6h3.5v1.5A2.5 2.5 0 0 1 5 17M17 7h-3v6h3.5v1.5A2.5 2.5 0 0 1 15 17" />
  )
};

const Icon: FC<Props> = ({ name, size = 16, strokeWidth = 1.8 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {ICON_PATHS[name]}
  </svg>
);

export default Icon;
