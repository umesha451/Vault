import { NewProjectFormData } from "~community/project/types/ProjectTypes";

/** Matches the backend `@Size(max = 120)` on the project name. */
export const MAX_PROJECT_NAME_LENGTH = 120;

export const NEW_PROJECT_INITIAL_VALUES: NewProjectFormData = { name: "" };
