import { FC, ReactNode } from "react";

interface Props {
  /** Used as both the accessible name and the tooltip. */
  label: string;
  onClick: () => void;
  children: ReactNode;
  /** Renders as a toggle (`aria-pressed`) with the "on" style. */
  isPressed?: boolean;
  className?: string;
}

const IconButton: FC<Props> = ({
  label,
  onClick,
  children,
  isPressed,
  className
}) => {
  const isToggle = typeof isPressed === "boolean";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      {...(isToggle && { "aria-pressed": isPressed })}
      className={[
        "flex size-8 flex-none items-center justify-center rounded-lg border-none",
        isPressed
          ? "bg-accent-bg text-accent-text"
          : "bg-transparent text-text-muted hover:bg-hover hover:text-text",
        className
      ].join(" ")}
    >
      {children}
    </button>
  );
};

export default IconButton;
