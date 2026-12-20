import { FC, ReactNode, useState } from "react";

import LoadingState from "~community/common/components/atoms/LoadingState/LoadingState";
import RowMenu from "~community/common/components/molecules/RowMenu/RowMenu";
import ConfirmDialog from "~community/common/components/organisms/ConfirmDialog/ConfirmDialog";
import { ToastType } from "~community/common/enums/ToastType";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useToast from "~community/common/hooks/useToast";
import useTranslator from "~community/common/hooks/useTranslator";
import {
  getInspoPieceImageUrl,
  useDeleteInspoPiece,
  useGetInspoPiece,
  useUpdateInspoPiece
} from "~community/inspo/api/InspoApi";
import MovePieceDialog from "~community/inspo/components/molecules/MovePieceDialog/MovePieceDialog";
import {
  InspoMoveTarget,
  InspoPiece,
  InspoPieceType,
  UpdatedInspoPiece
} from "~community/inspo/types/InspoTypes";
import {
  getSourceHost,
  getYouTubeVideoId
} from "~community/inspo/utils/inspoUtils";

interface Props {
  pieceId: number;
  /** False when the piece was not opened from an article: nothing to insert into. */
  canInsert: boolean;
  onInsert: (piece: InspoPiece) => void;
  /** Called before the delete request, so the tab can close first. */
  onDelete: () => void;
  onCloseTab: () => void;
  /** Projects the piece can move to: every project of the user except its own. */
  moveTargets: InspoMoveTarget[];
  /** Called after the move, so the tab can follow the piece to its new project. */
  onMoved: (projectId: number) => void;
  /** Rendered under the actions: the piece's comments (from the comment module). */
  commentSection: ReactNode;
}

const SECONDARY_ACTION_CLASS =
  "flex min-h-10 items-center rounded-[10px] border border-divider bg-transparent px-4 font-sans text-body text-text-soft no-underline hover:border-accent";

/** A piece opened as an editor tab: type and source, title, media, excerpt, actions. */
const InspoPieceView: FC<Props> = ({
  pieceId,
  canInsert,
  onInsert,
  onDelete,
  onCloseTab,
  moveTargets,
  onMoved,
  commentSection
}) => {
  const translateText = useTranslator("inspoModule", "piece");
  const typeText = useTranslator("inspoModule", "types");
  const showErrorToast = useApiErrorToast();
  const { setToastMessage } = useToast();
  const { data: piece, isError } = useGetInspoPiece(pieceId);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [moveTarget, setMoveTarget] = useState<InspoMoveTarget | null>(null);
  const [isMoving, setIsMoving] = useState(false);

  const handleMoved = (moved: UpdatedInspoPiece): void => {
    setIsMoving(false);
    onMoved(moved.projectId);
    if (moveTarget) {
      setToastMessage({
        toastType: ToastType.SUCCESS,
        title: translateText(["move", "moved"], { name: moveTarget.name })
      });
    }
  };

  const updatePiece = useUpdateInspoPiece(handleMoved, showErrorToast);

  const handleMove = (target: InspoMoveTarget): void => {
    setMoveTarget(target);
    updatePiece.mutate({ id: pieceId, projectId: target.id });
  };

  const deletePiece = useDeleteInspoPiece(() => {
    setToastMessage({
      toastType: ToastType.SUCCESS,
      title: translateText(["deleted"])
    });
  }, showErrorToast);

  const handleConfirmDelete = (): void => {
    setIsConfirmingDelete(false);
    onDelete();
    deletePiece.mutate(pieceId);
  };

  if (isError) {
    return (
      <div className="flex h-full min-h-80 flex-col items-center justify-center gap-3.5 p-6 text-center">
        <p className="m-0 text-body text-text-muted">
          {translateText(["loadFailed"])}
        </p>
        <button
          type="button"
          onClick={onCloseTab}
          className="min-h-[38px] rounded-[10px] border border-divider bg-transparent px-3.5 text-label text-text-soft"
        >
          {translateText(["closeTab"])}
        </button>
      </div>
    );
  }

  if (!piece)
    return <LoadingState className="mx-auto max-w-[680px] px-8 pt-10" />;

  // Pieces added before link previews have no site name: show the link's host.
  const source = piece.siteName
    ? piece.siteName
    : piece.sourceUrl && getSourceHost(piece.sourceUrl);
  const videoId =
    piece.type === InspoPieceType.VIDEO &&
    piece.sourceUrl &&
    getYouTubeVideoId(piece.sourceUrl);

  return (
    <article className="mx-auto flex max-w-[680px] flex-col gap-[18px] px-8 pt-10 pb-20">
      <div className="flex items-center gap-2 text-caption text-text-muted">
        <span className="rounded-full bg-tag-bg px-2 py-0.5 text-tag-text">
          {typeText([piece.type])}
        </span>
        <span className="flex-1">
          {translateText(["fromInspo"])}
          {source && ` · ${source}`}
        </span>
        <RowMenu
          label={translateText(["moreActions"], { title: piece.title })}
          items={[
            ...(moveTargets.length > 0
              ? [
                  {
                    label: translateText(["moveToProject"]),
                    onSelect: () => setIsMoving(true)
                  }
                ]
              : []),
            {
              label: translateText(["delete"]),
              onSelect: () => setIsConfirmingDelete(true),
              isDanger: true
            }
          ]}
        />
      </div>

      <h1 className="m-0 font-serif text-display leading-[1.25] font-semibold text-text-strong">
        {piece.title}
      </h1>

      {videoId && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title={translateText(["videoTitle"], { title: piece.title })}
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full rounded-xl border border-border-strong bg-black"
        />
      )}

      {piece.isImageAvailable && (
        // A same-session API image; next/image would need the API host in its config.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getInspoPieceImageUrl(piece.id)}
          alt={piece.title}
          className="w-full rounded-xl border border-border-strong bg-card object-contain"
        />
      )}

      {piece.excerpt && (
        <p className="m-0 font-serif text-article leading-[1.75] whitespace-pre-line text-text-article">
          {piece.excerpt}
        </p>
      )}

      <div className="flex flex-wrap gap-2.5 pt-1.5">
        {canInsert && (
          <button
            type="button"
            onClick={() => onInsert(piece)}
            className="min-h-10 rounded-[10px] border-none bg-primary px-4 font-sans text-body font-medium text-white"
          >
            {translateText(["insert"])}
          </button>
        )}
        {piece.sourceUrl && (
          <a
            href={piece.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={SECONDARY_ACTION_CLASS}
          >
            {translateText(["openOriginal"])}
            <span aria-hidden="true">&nbsp;↗</span>
            <span className="sr-only">{translateText(["opensInNewTab"])}</span>
          </a>
        )}
      </div>

      {commentSection}

      {moveTargets.length > 0 && (
        <MovePieceDialog
          key={`${piece.projectId}:${moveTargets.map((target) => target.id).join(",")}`}
          isOpen={isMoving}
          pieceTitle={piece.title}
          targets={moveTargets}
          isPending={updatePiece.isPending}
          onMove={handleMove}
          onClose={() => setIsMoving(false)}
        />
      )}

      <ConfirmDialog
        content={
          isConfirmingDelete
            ? {
                title: translateText(["deleteTitle"], { title: piece.title }),
                description: translateText(["deleteDescription"])
              }
            : null
        }
        confirmLabel={translateText(["delete"])}
        cancelLabel={translateText(["cancel"])}
        isPending={deletePiece.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setIsConfirmingDelete(false)}
      />
    </article>
  );
};

export default InspoPieceView;
