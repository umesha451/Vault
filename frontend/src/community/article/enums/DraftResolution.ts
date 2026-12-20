/** What to do with a local draft when its article opens. */
export enum DraftResolution {
  /** No draft, or it matches what the server has. */
  NONE = "NONE",
  /** The server has not changed since the draft began: put the draft back. */
  RESTORE = "RESTORE",
  /** The article was saved elsewhere after the draft began: ask before replacing it. */
  CONFLICT = "CONFLICT"
}
