import { FC } from "react";

import Icon from "~community/common/components/atoms/Icon/Icon";
import IconButton from "~community/common/components/atoms/IconButton/IconButton";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import { useGetCurrentUser } from "~community/user/api/UserApi";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

const getInitials = (name: string): string =>
  name
    .split(" ")
    .filter((part) => part.length > 0)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

const LeftNav: FC = () => {
  const translateText = useTranslator("workspaceModule", "nav");
  const isNavCollapsed = useWorkspaceStore((state) => state.isNavCollapsed);
  const toggleNav = useWorkspaceStore((state) => state.toggleNav);
  const { data: user } = useGetCurrentUser();

  if (isNavCollapsed) {
    return (
      <nav
        aria-label={translateText(["label"])}
        className="flex flex-[0_0_52px] flex-col items-center gap-2 border-r border-border bg-nav py-3.5 max-wide:basis-full"
      >
        <IconButton label={translateText(["expand"])} onClick={toggleNav}>
          <Icon name={IconName.SIDEBAR_LEFT} size={17} />
        </IconButton>
      </nav>
    );
  }

  return (
    <nav
      aria-label={translateText(["label"])}
      className="flex flex-[0_0_240px] flex-col gap-[18px] border-r border-border bg-nav px-2.5 py-3.5 max-wide:basis-full"
    >
      <div className="flex items-center gap-2.5 pr-1 pl-1.5">
        <div
          aria-hidden="true"
          className="flex size-7 items-center justify-center rounded-lg bg-accent-bg text-accent-logo"
        >
          <Icon name={IconName.LOGO} size={16} />
        </div>
        <span className="flex-1 font-serif text-article font-semibold">
          {translateText(["appName"])}
        </span>
        <IconButton label={translateText(["collapse"])} onClick={toggleNav}>
          <Icon name={IconName.SIDEBAR_LEFT} size={17} />
        </IconButton>
      </div>

      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 px-2.5 pb-1.5 text-caption font-normal tracking-[0.08em] text-text-muted uppercase">
          {translateText(["projectsHeading"])}
        </h2>
        <p className="m-0 px-2.5 text-label text-text-faint">
          {translateText(["noProjects"])}
        </p>
      </div>

      {user && (
        <div className="mt-auto flex items-center gap-2.5 border-t border-border px-2 pt-2.5">
          <div
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-full bg-accent-bg text-caption font-semibold text-accent-text"
          >
            {getInitials(user.name)}
          </div>
          <span className="text-text-soft">{user.name}</span>
        </div>
      )}
    </nav>
  );
};

export default LeftNav;
