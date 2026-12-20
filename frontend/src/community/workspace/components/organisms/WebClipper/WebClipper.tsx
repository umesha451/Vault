import { FC, FormEvent, useEffect, useRef, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/router";
import { ParsedUrlQuery } from "querystring";

import LoadingState from "~community/common/components/atoms/LoadingState/LoadingState";
import { ROUTES } from "~community/common/constants/routes";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useTranslator from "~community/common/hooks/useTranslator";
import {
  useCreateInspoPiece,
  useDeleteInspoPiece,
  useUpdateInspoPiece
} from "~community/inspo/api/InspoApi";
import {
  INSPO_CHANGE_CHANNEL,
  MAX_EXCERPT_LENGTH,
  MAX_PIECE_TITLE_LENGTH,
  MAX_SOURCE_URL_LENGTH
} from "~community/inspo/constants/inspoConstants";
import {
  CreateInspoPiecePayload,
  CreatedInspoPiece,
  InspoPieceType,
  UpdatedInspoPiece
} from "~community/inspo/types/InspoTypes";
import { getYouTubeVideoId } from "~community/inspo/utils/inspoUtils";
import { useGetProjectTree } from "~community/project/api/ProjectApi";
import { ClipStatus } from "~community/workspace/enums/ClipStatus";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

interface SavedClip {
  pieceId: number;
  projectId: number;
}

const BUTTON_CLASS =
  "min-h-9 rounded-lg border border-divider bg-transparent px-3.5 text-label text-text-soft hover:border-accent";
const PRIMARY_BUTTON_CLASS =
  "min-h-9 rounded-lg border-none bg-primary px-3.5 text-label font-medium text-white disabled:opacity-60";

/**
 * The page the bookmarklet opens in a small window, with the clipped page's URL, title and
 * selected text in the query. It saves them to the last-used project as soon as it loads,
 * then offers Undo and Change project. Everything from the query is treated as plain text.
 */
const WebClipper: FC = () => {
  const translateText = useTranslator("workspaceModule", "clip");
  const router = useRouter();
  const showErrorToast = useApiErrorToast();
  const { data: projectTree } = useGetProjectTree();
  const selectedProjectId = useWorkspaceStore(
    (state) => state.selectedProjectId
  );
  const selectProject = useWorkspaceStore((state) => state.selectProject);
  const [isStoreReady, setIsStoreReady] = useState(false);
  const [status, setStatus] = useState(ClipStatus.SAVING);
  const [saved, setSaved] = useState<SavedClip | null>(null);
  const [isChangingProject, setIsChangingProject] = useState(false);
  const [targetProjectId, setTargetProjectId] = useState<number | null>(null);
  const hasStartedRef = useRef(false);

  useEffect(() => {
    Promise.resolve(useWorkspaceStore.persist.rehydrate()).then(() =>
      setIsStoreReady(true)
    );
  }, []);

  const announceInspoChange = (): void => {
    const channel = new BroadcastChannel(INSPO_CHANGE_CHANNEL);
    channel.postMessage("changed");
    channel.close();
  };

  const readText = (value: ParsedUrlQuery[string]): string =>
    typeof value === "string"
      ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      : "";

  const sourceUrl = readText(router.query.url).trim();
  const isUrlValid =
    sourceUrl.length <= MAX_SOURCE_URL_LENGTH &&
    /^https?:\/\/\S+$/.test(sourceUrl) &&
    URL.canParse(sourceUrl);
  const title = readText(router.query.title)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_PIECE_TITLE_LENGTH);
  const excerpt = readText(router.query.text)
    .trim()
    .slice(0, MAX_EXCERPT_LENGTH);

  const projects = projectTree ? projectTree.projects : [];
  const lastUsedProject = projects.find(
    (project) => project.id === selectedProjectId
  );
  const defaultProject = lastUsedProject ? lastUsedProject : projects[0];
  const savedProject =
    saved && projects.find((project) => project.id === saved.projectId);

  const handleCreated = (piece: CreatedInspoPiece): void => {
    setSaved({ pieceId: piece.id, projectId: piece.projectId });
    setStatus(ClipStatus.SAVED);
    announceInspoChange();
  };

  const handleCreateFailed: typeof showErrorToast = (error) => {
    setStatus(ClipStatus.FAILED);
    showErrorToast(error);
  };

  const handleMoved = (piece: UpdatedInspoPiece): void => {
    setSaved({ pieceId: piece.id, projectId: piece.projectId });
    selectProject(piece.projectId);
    setIsChangingProject(false);
    announceInspoChange();
  };

  const handleRemoved = (): void => {
    setStatus(ClipStatus.REMOVED);
    announceInspoChange();
  };

  const createPiece = useCreateInspoPiece(handleCreated, handleCreateFailed);
  const updatePiece = useUpdateInspoPiece(handleMoved, showErrorToast);
  const deletePiece = useDeleteInspoPiece(handleRemoved, showErrorToast);

  const buildPayload = (projectId: number): CreateInspoPiecePayload => {
    const getType = (): InspoPieceType => {
      if (excerpt) return InspoPieceType.ARTICLE;
      if (getYouTubeVideoId(sourceUrl)) return InspoPieceType.VIDEO;
      return InspoPieceType.LINK;
    };
    return {
      projectId,
      type: getType(),
      title,
      sourceUrl,
      siteName: "",
      excerpt,
      file: null
    };
  };

  const handleRetry = (projectId: number): void => {
    setStatus(ClipStatus.SAVING);
    createPiece.mutate(buildPayload(projectId));
  };

  useEffect(() => {
    if (hasStartedRef.current) return;
    if (!router.isReady || !isStoreReady || !isUrlValid || !defaultProject)
      return;
    hasStartedRef.current = true;
    selectProject(defaultProject.id);
    createPiece.mutate(buildPayload(defaultProject.id));
  });

  const handleChangeProject = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!saved || !targetProjectId || updatePiece.isPending) return;
    updatePiece.mutate({ id: saved.pieceId, projectId: targetProjectId });
  };

  const handleUndo = (): void => {
    if (!saved || deletePiece.isPending) return;
    deletePiece.mutate(saved.pieceId);
  };

  const handleStartChange = (): void => {
    const other = projects.find(
      (project) => saved && project.id !== saved.projectId
    );
    if (other) setTargetProjectId(other.id);
    setIsChangingProject(true);
  };

  const renderBody = () => {
    if (router.isReady && !isUrlValid) {
      return (
        <>
          <h1 className="m-0 text-body font-semibold text-text-strong">
            {translateText(["invalidTitle"])}
          </h1>
          <p className="m-0 text-label text-text-soft">
            {translateText(["invalidDescription"])}
          </p>
        </>
      );
    }
    if (projectTree && projects.length === 0) {
      return (
        <>
          <h1 className="m-0 text-body font-semibold text-text-strong">
            {translateText(["noProjectTitle"])}
          </h1>
          <Link
            href={ROUTES.HOME}
            target="_blank"
            className="text-label text-accent"
          >
            {translateText(["openVault"])}
          </Link>
        </>
      );
    }
    if (status === ClipStatus.FAILED && defaultProject) {
      return (
        <>
          <p role="alert" className="m-0 text-label text-danger">
            {translateText(["failed"])}
          </p>
          <button
            type="button"
            onClick={() => handleRetry(defaultProject.id)}
            className={PRIMARY_BUTTON_CLASS}
          >
            {translateText(["retry"])}
          </button>
        </>
      );
    }
    if (status === ClipStatus.REMOVED) {
      return (
        <>
          <p className="m-0 text-body text-text-strong">
            {translateText(["removed"])}
          </p>
          <button
            type="button"
            onClick={() => window.close()}
            className={BUTTON_CLASS}
          >
            {translateText(["close"])}
          </button>
        </>
      );
    }
    if (status === ClipStatus.SAVED && saved && savedProject) {
      return (
        <>
          <div className="flex flex-col gap-1">
            <p className="m-0 text-body font-semibold text-text-strong">
              {translateText(["saved"], { project: savedProject.name })}
            </p>
            {title && (
              <p className="m-0 line-clamp-2 text-label break-words text-text-soft">
                {title}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={deletePiece.isPending}
              className={BUTTON_CLASS}
            >
              {translateText(["undo"])}
            </button>
            {projects.length > 1 && (
              <button
                type="button"
                onClick={handleStartChange}
                aria-expanded={isChangingProject}
                className={BUTTON_CLASS}
              >
                {translateText(["changeProject"])}
              </button>
            )}
            <button
              type="button"
              onClick={() => window.close()}
              className={BUTTON_CLASS}
            >
              {translateText(["close"])}
            </button>
          </div>
          {isChangingProject && targetProjectId && (
            <form
              onSubmit={handleChangeProject}
              className="flex flex-col gap-2"
            >
              <label className="flex flex-col gap-1.5 text-label text-text-soft">
                {translateText(["project"])}
                <select
                  value={targetProjectId}
                  onChange={(event) =>
                    setTargetProjectId(Number(event.target.value))
                  }
                  autoFocus
                  className="min-h-10 rounded-lg border border-divider bg-card px-3 text-body text-text"
                >
                  {projects
                    .filter((project) => project.id !== saved.projectId)
                    .map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                </select>
              </label>
              <button
                type="submit"
                disabled={updatePiece.isPending}
                className={`${PRIMARY_BUTTON_CLASS} self-start`}
              >
                {translateText(["move"])}
              </button>
            </form>
          )}
        </>
      );
    }
    return (
      <>
        <p className="m-0 text-label text-text-soft">
          {translateText(["saving"])}
        </p>
        <LoadingState />
      </>
    );
  };

  return (
    <main className="flex min-h-dvh items-start justify-center bg-bg p-4 text-text">
      <section
        role="status"
        aria-live="polite"
        aria-label={translateText(["label"])}
        className="flex w-full max-w-[400px] flex-col gap-3 rounded-xl border border-divider bg-row-hover p-4"
      >
        {renderBody()}
      </section>
    </main>
  );
};

export default WebClipper;
