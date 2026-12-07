import { FC, useEffect } from "react";

import Icon from "~community/common/components/atoms/Icon/Icon";
import IconButton from "~community/common/components/atoms/IconButton/IconButton";
import { TOAST_DURATION_MS } from "~community/common/constants/configs";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import { useToastStore } from "~community/common/store/toastStore";

/** Global toast. Rendered once in `_app`; shown via `useToast().setToastMessage`. */
const Toast: FC = () => {
  const translateText = useTranslator("commonModule", "toast");
  const toast = useToastStore((state) => state.toast);
  const closeToast = useToastStore((state) => state.closeToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(closeToast, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, closeToast]);

  const handleAction = (): void => {
    if (toast && toast.onAction) toast.onAction();
    closeToast();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
    >
      {toast && (
        <div className="pointer-events-auto flex min-h-11 items-center gap-3 rounded-[10px] border border-divider bg-row-hover py-1 pr-1.5 pl-4 text-label text-text shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
          <span>
            <span className="font-medium text-text-strong">{toast.title}</span>
            {toast.description && (
              <span className="ml-2 text-text-muted">{toast.description}</span>
            )}
          </span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={handleAction}
              className="min-h-8 rounded-lg px-2.5 font-medium text-accent hover:bg-hover"
            >
              {toast.actionLabel}
            </button>
          )}
          <IconButton label={translateText(["dismiss"])} onClick={closeToast}>
            <Icon name={IconName.CLOSE} size={14} />
          </IconButton>
        </div>
      )}
    </div>
  );
};

export default Toast;
