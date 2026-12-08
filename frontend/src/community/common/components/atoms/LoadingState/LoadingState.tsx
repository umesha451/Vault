import { FC } from "react";

import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  className?: string;
}

/** Shown while data loads. Announced politely to screen readers. */
const LoadingState: FC<Props> = ({ className }) => {
  const translateText = useTranslator("commonModule", "states");

  return (
    <p
      role="status"
      className={[
        "m-0 animate-pulse text-label text-text-faint",
        className
      ].join(" ")}
    >
      {translateText(["loading"])}
    </p>
  );
};

export default LoadingState;
