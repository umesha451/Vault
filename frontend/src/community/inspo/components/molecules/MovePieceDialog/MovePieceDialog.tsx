import {
  FC,
  FormEvent,
  SyntheticEvent,
  useEffect,
  useRef,
  useState
} from "react";

import useTranslator from "~community/common/hooks/useTranslator";
import { InspoMoveTarget } from "~community/inspo/types/InspoTypes";

interface Props {
  isOpen: boolean;
  pieceTitle: string;
  /** The projects the piece can go to (never its current one). */
  targets: InspoMoveTarget[];
  isPending: boolean;
  onMove: (target: InspoMoveTarget) => void;
  onClose: () => void;
}

/** Picks the project a piece moves to. Native modal <dialog>: focus trap, Escape, focus return. */
const MovePieceDialog: FC<Props> = ({
  isOpen,
  pieceTitle,
  targets,
  isPending,
  onMove,
  onClose
}) => {
  const translateText = useTranslator("inspoModule", "piece", "move");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedId, setSelectedId] = useState(targets[0].id);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>): void => {
    event.preventDefault();
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (isPending) return;
    const target = targets.find((item) => item.id === selectedId);
    if (target) onMove(target);
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby="move-piece-title"
      aria-describedby="move-piece-description"
      className="m-auto w-[min(400px,calc(100vw-32px))] rounded-xl border border-divider bg-row-hover p-5 text-text shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop:bg-black/60"
    >
      {isOpen && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <h2
            id="move-piece-title"
            className="m-0 text-body font-semibold text-text-strong"
          >
            {translateText(["title"], { title: pieceTitle })}
          </h2>
          <p
            id="move-piece-description"
            className="m-0 text-label leading-normal text-text-soft"
          >
            {translateText(["description"])}
          </p>
          <label className="flex flex-col gap-1.5 text-label text-text-soft">
            {translateText(["project"])}
            <select
              value={selectedId}
              onChange={(event) => setSelectedId(Number(event.target.value))}
              autoFocus
              className="min-h-10 rounded-lg border border-divider bg-card px-3 text-body text-text"
            >
              {targets.map((target) => (
                <option key={target.id} value={target.id}>
                  {target.name}
                </option>
              ))}
            </select>
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-9 rounded-lg border border-divider bg-transparent px-3.5 text-label text-text-soft"
            >
              {translateText(["cancel"])}
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="min-h-9 rounded-lg border-none bg-primary px-3.5 text-label font-medium text-white disabled:opacity-60"
            >
              {translateText(["confirm"])}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
};

export default MovePieceDialog;
