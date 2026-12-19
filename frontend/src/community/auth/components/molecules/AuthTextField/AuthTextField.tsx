import { ChangeEvent, FC } from "react";

interface Props {
  id: string;
  name: string;
  label: string;
  type: "text" | "email" | "password";
  autoComplete: string;
  value: string;
  error: string | false;
  hint?: string;
  autoFocus?: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

/** Labelled input for the sign-in and sign-up forms, with its error announced. */
const AuthTextField: FC<Props> = ({
  id,
  name,
  label,
  type,
  autoComplete,
  value,
  error,
  hint,
  autoFocus,
  onChange
}) => {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-label font-medium text-text-soft">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        {...(describedBy && { "aria-describedby": describedBy })}
        className="min-h-10 rounded-lg border border-divider bg-bg px-3 text-body text-text placeholder:text-text-faint"
      />
      {hint && !error && (
        <p id={hintId} className="m-0 text-caption text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="m-0 text-caption text-danger">
          {error}
        </p>
      )}
    </div>
  );
};

export default AuthTextField;
