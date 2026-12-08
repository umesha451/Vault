import { FC } from "react";

import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  message: string;
  onRetry: () => void;
  className?: string;
}

/** A failed load, with a way to try again (e.g. the backend was not running). */
const ErrorState: FC<Props> = ({ message, onRetry, className }) => {
  const translateText = useTranslator("commonModule", "states");

  return (
    <div
      role="alert"
      className={["flex flex-col items-start gap-2", className].join(" ")}
    >
      <p className="m-0 text-label text-text-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-8 rounded-lg border border-divider bg-transparent px-3 text-label text-text-soft hover:border-accent"
      >
        {translateText(["retry"])}
      </button>
    </div>
  );
};

export default ErrorState;
