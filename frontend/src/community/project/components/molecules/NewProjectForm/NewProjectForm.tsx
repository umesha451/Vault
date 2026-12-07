import { FC, KeyboardEvent } from "react";

import { useFormik } from "formik";

import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useTranslator from "~community/common/hooks/useTranslator";
import { useCreateProject } from "~community/project/api/ProjectApi";
import { NEW_PROJECT_INITIAL_VALUES } from "~community/project/constants/projectConstants";
import { NewProjectFormData } from "~community/project/types/ProjectTypes";
import { newProjectValidation } from "~community/project/utils/validations";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

const NAME_INPUT_ID = "new-project-name";
const NAME_ERROR_ID = "new-project-name-error";

/** Inline form in the nav: Enter creates, Escape cancels. */
const NewProjectForm: FC = () => {
  const translateText = useTranslator("projectModule", "newProjectForm");
  const showErrorToast = useApiErrorToast();
  const setCreatingProject = useWorkspaceStore(
    (state) => state.setCreatingProject
  );
  const selectProject = useWorkspaceStore((state) => state.selectProject);
  const expandProject = useWorkspaceStore((state) => state.expandProject);

  const { mutate, isPending } = useCreateProject((project) => {
    selectProject(project.id);
    expandProject(project.id);
    setCreatingProject(false);
  }, showErrorToast);

  const formik = useFormik<NewProjectFormData>({
    initialValues: NEW_PROJECT_INITIAL_VALUES,
    validationSchema: newProjectValidation(translateText),
    validateOnBlur: false,
    onSubmit: (values) => {
      if (isPending) return;
      mutate({ name: values.name.trim() });
    }
  });

  const handleCancel = (): void => {
    setCreatingProject(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      handleCancel();
    }
  };

  const hasError = Boolean(formik.submitCount > 0 && formik.errors.name);

  return (
    <form
      onSubmit={formik.handleSubmit}
      noValidate
      className="flex flex-col gap-2 px-1.5 pt-1"
    >
      <label htmlFor={NAME_INPUT_ID} className="sr-only">
        {translateText(["label"])}
      </label>
      <input
        id={NAME_INPUT_ID}
        name="name"
        type="text"
        autoFocus
        autoComplete="off"
        placeholder={translateText(["placeholder"])}
        value={formik.values.name}
        onChange={formik.handleChange}
        onKeyDown={handleKeyDown}
        aria-invalid={hasError}
        {...(hasError && { "aria-describedby": NAME_ERROR_ID })}
        className="min-h-9 rounded-lg border border-divider bg-bg px-2.5 text-label text-text placeholder:text-text-faint"
      />
      {hasError && (
        <p
          id={NAME_ERROR_ID}
          role="alert"
          className="m-0 text-caption text-danger"
        >
          {formik.errors.name}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="min-h-8 rounded-lg border-none bg-primary px-3 text-label font-medium text-white disabled:opacity-60"
        >
          {translateText(["create"])}
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="min-h-8 rounded-lg border border-divider bg-transparent px-3 text-label text-text-soft"
        >
          {translateText(["cancel"])}
        </button>
      </div>
    </form>
  );
};

export default NewProjectForm;
