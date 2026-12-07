import { FC, SyntheticEvent, useEffect, useRef } from "react";

export interface ConfirmDialogContent {
  title: string;
  description: string;
}

interface Props {
  /** The dialog is open while this is set. */
  content: ConfirmDialogContent | null;
  confirmLabel: string;
  cancelLabel: string;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Confirmation for destructive actions. Uses the native modal <dialog>, which traps focus,
 * closes on Escape and restores focus to the element that opened it.
 */
const ConfirmDialog: FC<Props> = ({
  content,
  confirmLabel,
  cancelLabel,
  isPending,
  onConfirm,
  onClose
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = content !== null;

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

  const handleConfirm = (): void => {
    if (isPending) return;
    onConfirm();
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      className="m-auto w-[min(400px,calc(100vw-32px))] rounded-xl border border-divider bg-row-hover p-5 text-text shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop:bg-black/60"
    >
      {content && (
        <div className="flex flex-col gap-3">
          <h2
            id="confirm-dialog-title"
            className="m-0 text-body font-semibold text-text-strong"
          >
            {content.title}
          </h2>
          <p
            id="confirm-dialog-description"
            className="m-0 text-label leading-normal text-text-soft"
          >
            {content.description}
          </p>
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              autoFocus
              className="min-h-9 rounded-lg border border-divider bg-transparent px-3.5 text-label text-text-soft"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isPending}
              className="min-h-9 rounded-lg border-none bg-danger-strong px-3.5 text-label font-medium text-white disabled:opacity-60"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};

export default ConfirmDialog;
