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
  [IconName.CHEVRON_RIGHT]: <path d="m9 18 6-6-6-6" />,
  [IconName.CHEVRON_DOWN]: <path d="m6 9 6 6 6-6" />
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
