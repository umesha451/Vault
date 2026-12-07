import { StateCreator } from "zustand";

export interface ProjectNavSlice {
  /** Project new articles go into. */
  selectedProjectId: number | null;
  expandedProjectIds: number[];
  isCreatingProject: boolean;
  selectProject: (projectId: number) => void;
  toggleProjectExpanded: (projectId: number) => void;
  expandProject: (projectId: number) => void;
  setCreatingProject: (isCreatingProject: boolean) => void;
}

export const createProjectNavSlice: StateCreator<ProjectNavSlice> = (set) => ({
  selectedProjectId: null,
  expandedProjectIds: [],
  isCreatingProject: false,

  selectProject: (selectedProjectId) => set({ selectedProjectId }),

  toggleProjectExpanded: (projectId) =>
    set((state) => ({
      expandedProjectIds: state.expandedProjectIds.includes(projectId)
        ? state.expandedProjectIds.filter((id) => id !== projectId)
        : [...state.expandedProjectIds, projectId]
    })),

  expandProject: (projectId) =>
    set((state) =>
      state.expandedProjectIds.includes(projectId)
        ? state
        : { expandedProjectIds: [...state.expandedProjectIds, projectId] }
    ),

  setCreatingProject: (isCreatingProject) => set({ isCreatingProject })
});
