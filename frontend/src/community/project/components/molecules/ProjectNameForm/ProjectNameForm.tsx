import { FC, KeyboardEvent } from "react";

import { useFormik } from "formik";

import useTranslator from "~community/common/hooks/useTranslator";
import { ProjectNameFormData } from "~community/project/types/ProjectTypes";
import { projectNameValidation } from "~community/project/utils/validations";

interface Props {
  /** Distinguishes the field when two forms could be on screen. */
  idPrefix: string;
  initialName: string;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (name: string) => void;
  onCancel: () => void;
}

/** Inline project name field used for New project and Rename. Enter saves, Escape cancels. */
const ProjectNameForm: FC<Props> = ({
  idPrefix,
  initialName,
  submitLabel,
  isPending,
  onSubmit,
  onCancel
}) => {
  const translateText = useTranslator("projectModule", "projectNameForm");
  const inputId = `${idPrefix}-name`;
  const errorId = `${idPrefix}-name-error`;

  const formik = useFormik<ProjectNameFormData>({
    initialValues: { name: initialName },
    validationSchema: projectNameValidation(translateText),
    validateOnBlur: false,
    onSubmit: (values) => {
      if (isPending) return;
      onSubmit(values.name.trim());
    }
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  };

  const hasError = Boolean(formik.submitCount > 0 && formik.errors.name);

  return (
    <form
      onSubmit={formik.handleSubmit}
      noValidate
      className="flex flex-col gap-2 px-1.5 pt-1"
    >
      <label htmlFor={inputId} className="sr-only">
        {translateText(["label"])}
      </label>
      <input
        id={inputId}
        name="name"
        type="text"
        autoFocus
        autoComplete="off"
        placeholder={translateText(["placeholder"])}
        value={formik.values.name}
        onChange={formik.handleChange}
        onFocus={(event) => event.target.select()}
        onKeyDown={handleKeyDown}
        aria-invalid={hasError}
        {...(hasError && { "aria-describedby": errorId })}
        className="min-h-9 rounded-lg border border-divider bg-bg px-2.5 text-label text-text placeholder:text-text-faint"
      />
      {hasError && (
        <p id={errorId} role="alert" className="m-0 text-caption text-danger">
          {formik.errors.name}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="min-h-8 rounded-lg border-none bg-primary px-3 text-label font-medium text-white disabled:opacity-60"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-8 rounded-lg border border-divider bg-transparent px-3 text-label text-text-soft"
        >
          {translateText(["cancel"])}
        </button>
      </div>
    </form>
  );
};

export default ProjectNameForm;
