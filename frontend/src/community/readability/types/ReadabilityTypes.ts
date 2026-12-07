/** Order matches the issues list in the Readability panel. */
export enum IssueKind {
  VERY_HARD = "VERY_HARD",
  HARD = "HARD",
  SIMPLER_WORD = "SIMPLER_WORD",
  ADVERB = "ADVERB",
  PASSIVE = "PASSIVE"
}

/** A paragraph's text and the document position of its first character. */
export interface TextBlock {
  text: string;
  pos: number;
}

/** A range to highlight in the editor, in document positions. */
export interface Highlight {
  from: number;
  to: number;
  kind: IssueKind;
}

/** Data for the concrete fix shown under an issue; worded by the panel. */
export type IssueExample =
  | { kind: IssueKind.VERY_HARD; opening: string; wordCount: number }
  | { kind: IssueKind.HARD; opening: string }
  | { kind: IssueKind.SIMPLER_WORD; word: string; replacement: string }
  | { kind: IssueKind.ADVERB; word: string; isWeakener: boolean }
  | { kind: IssueKind.PASSIVE; phrase: string };

export interface IssueSummary {
  kind: IssueKind;
  count: number;
  /** The first instance in the text, or null when there is none. */
  example: IssueExample | null;
}

export interface ReadabilityReport {
  /** Automated Readability Index of the whole text, rounded; null with no words. */
  grade: number | null;
  words: number;
  sentences: number;
  paragraphs: number;
  readingMinutes: number;
  issues: IssueSummary[];
}

export interface ReadabilityAnalysis {
  report: ReadabilityReport;
  highlights: Highlight[];
}
