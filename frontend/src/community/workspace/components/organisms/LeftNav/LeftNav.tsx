import { FC } from "react";

import Link from "next/link";

import Icon from "~community/common/components/atoms/Icon/Icon";
import IconButton from "~community/common/components/atoms/IconButton/IconButton";
import ThemeToggle from "~community/common/components/molecules/ThemeToggle/ThemeToggle";
import { ROUTES } from "~community/common/constants/routes";
import { IconName } from "~community/common/enums/IconName";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useTranslator from "~community/common/hooks/useTranslator";
import {
  useCreateProject,
  useGetProjectTree
} from "~community/project/api/ProjectApi";
import ProjectNameForm from "~community/project/components/molecules/ProjectNameForm/ProjectNameForm";
import { useGetCurrentUser } from "~community/user/api/UserApi";
import ProjectTree from "~community/workspace/components/organisms/ProjectTree/ProjectTree";
import useNewArticle from "~community/workspace/hooks/useNewArticle";
import useSignOutOfWorkspace from "~community/workspace/hooks/useSignOutOfWorkspace";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

const LeftNav: FC = () => {
  const translateText = useTranslator("workspaceModule", "nav");
  const formText = useTranslator("projectModule", "projectNameForm");
  const getInitials = (name: string): string =>
    name
      .split(" ")
      .filter((part) => part.length > 0)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  const showErrorToast = useApiErrorToast();
  const isNavCollapsed = useWorkspaceStore((state) => state.isNavCollapsed);
  const isCreatingProject = useWorkspaceStore(
    (state) => state.isCreatingProject
  );
  const selectedProjectId = useWorkspaceStore(
    (state) => state.selectedProjectId
  );
  const toggleNav = useWorkspaceStore((state) => state.toggleNav);
  const selectProject = useWorkspaceStore((state) => state.selectProject);
  const expandProject = useWorkspaceStore((state) => state.expandProject);
  const setCreatingProject = useWorkspaceStore(
    (state) => state.setCreatingProject
  );
  const { data: user } = useGetCurrentUser();
  const signOut = useSignOutOfWorkspace();
  const { data: tree } = useGetProjectTree();
  const { createNewArticle, isPending } = useNewArticle();
  const createProject = useCreateProject((project) => {
    selectProject(project.id);
    expandProject(project.id);
    setCreatingProject(false);
  }, showErrorToast);

  const handleRailProject = (projectId: number): void => {
    selectProject(projectId);
    expandProject(projectId);
    toggleNav();
  };

  if (isNavCollapsed) {
    return (
      <nav
        aria-label={translateText(["label"])}
        className="flex min-w-0 flex-[0_0_52px] flex-col items-center gap-2 border-r border-border bg-nav py-3.5 max-wide:basis-full max-wide:flex-row max-wide:px-3"
      >
        <IconButton label={translateText(["expand"])} onClick={toggleNav}>
          <Icon name={IconName.SIDEBAR_LEFT} size={17} />
        </IconButton>
        {tree &&
          tree.projects.map((project) => (
            <IconButton
              key={project.id}
              label={project.name}
              onClick={() => handleRailProject(project.id)}
              isPressed={project.id === selectedProjectId}
              className="text-caption font-semibold"
            >
              {getInitials(project.name)}
            </IconButton>
          ))}
      </nav>
    );
  }

  return (
    <nav
      aria-label={translateText(["label"])}
      className="flex min-h-0 min-w-0 flex-[0_0_240px] flex-col gap-[18px] border-r border-border bg-nav px-2.5 py-3.5 max-wide:basis-full"
    >
      <div className="flex items-center gap-2.5 pr-1 pl-1.5">
        <div
          aria-hidden="true"
          className="flex size-7 items-center justify-center rounded-lg bg-accent-bg text-accent-logo"
        >
          <Icon name={IconName.LOGO} size={16} />
        </div>
        <h1 className="m-0 flex-1 font-serif text-article font-semibold">
          {translateText(["appName"])}
        </h1>
        <ThemeToggle />
        <IconButton label={translateText(["collapse"])} onClick={toggleNav}>
          <Icon name={IconName.SIDEBAR_LEFT} size={17} />
        </IconButton>
      </div>

      <div className="flex min-h-0 flex-col gap-0.5 overflow-y-auto">
        <h2 className="m-0 px-2.5 pb-1.5 text-caption font-normal tracking-[0.08em] text-text-muted uppercase">
          {translateText(["projectsHeading"])}
        </h2>
        <ProjectTree />
        <button
          type="button"
          onClick={createNewArticle}
          disabled={isPending}
          className="mt-1 flex min-h-9 w-full items-center gap-2.5 rounded-lg border-none bg-transparent px-2.5 text-left text-body text-accent-logo hover:bg-row-hover"
        >
          <Icon name={IconName.PLUS} size={14} strokeWidth={2} />
          {translateText(["newArticle"])}
        </button>
        {isCreatingProject ? (
          <ProjectNameForm
            idPrefix="new-project"
            initialName=""
            submitLabel={formText(["create"])}
            isPending={createProject.isPending}
            onSubmit={(name) => createProject.mutate({ name })}
            onCancel={() => setCreatingProject(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setCreatingProject(true)}
            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg border-none bg-transparent px-2.5 text-left text-body text-text-muted hover:bg-row-hover"
          >
            <Icon name={IconName.PLUS} size={14} strokeWidth={2} />
            {translateText(["newProject"])}
          </button>
        )}
      </div>

      {user && (
        <div className="mt-auto flex items-center gap-2.5 border-t border-border px-2 pt-2.5">
          <div
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-full bg-accent-bg text-caption font-semibold text-accent-text"
          >
            {getInitials(user.name)}
          </div>
          <Link
            href={ROUTES.ACCOUNT}
            aria-label={translateText(["account"], { name: user.name })}
            className="min-w-0 flex-1 truncate rounded-md text-text-soft no-underline hover:text-text"
          >
            {user.name}
          </Link>
          <button
            type="button"
            onClick={() => signOut.mutate()}
            disabled={signOut.isPending}
            className="min-h-8 shrink-0 rounded-lg border-none bg-transparent px-2 text-label text-text-muted hover:bg-row-hover hover:text-text disabled:opacity-60"
          >
            {translateText(["signOut"])}
          </button>
        </div>
      )}
    </nav>
  );
};

export default LeftNav;
