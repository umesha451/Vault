export enum SaveStatus {
  /** Edited, waiting for the autosave delay. */
  DIRTY = "DIRTY",
  SAVING = "SAVING",
  SAVED = "SAVED",
  ERROR = "ERROR"
}
