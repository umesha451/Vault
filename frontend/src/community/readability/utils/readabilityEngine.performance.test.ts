import { READABILITY_REPORT_DELAY_MS } from "~community/readability/constants/readabilityConstants";
import { TextBlock } from "~community/readability/types/ReadabilityTypes";
import { analyzeReadability } from "~community/readability/utils/readabilityEngine";

/**
 * NFR: readability results within 300 ms after a pause for a 3,000-word article. The
 * report waits READABILITY_REPORT_DELAY_MS after the last edit, then runs the engine,
 * so the engine has the rest of the budget. The highlights run the same engine on every
 * keystroke, which the 50 ms typing budget also covers.
 */
const RESULTS_BUDGET_MS = 300;
const KEYSTROKE_BUDGET_MS = 50;
const TARGET_WORDS = 3000;

const SENTENCES = [
  "The web was once a quiet place where pages loaded quickly and readers stayed for the words.",
  "Now it is really very loud.",
  "Every page we visit is utilized by dozens of scripts that are loaded in order to track us across the network, which is a practice that has been criticized by many writers who believe that respect for the reader should come first.",
  "We should simply write less code.",
  "Pages were built by people who cared, and they were read by people who had time."
];

/** Each article's text is unique (run number in every block), so nothing is cached. */
const buildArticle = (run: number): TextBlock[] => {
  const blocks: TextBlock[] = [];
  let words = 0;
  let pos = 1;
  while (words < TARGET_WORDS) {
    const text = `${SENTENCES.join(" ")} Draft ${run} part ${blocks.length}.`;
    blocks.push({ text, pos });
    words += text.split(/\s+/).length;
    pos += text.length + 2;
  }
  return blocks;
};

const percentile = (times: number[], share: number): number =>
  [...times].sort((a, b) => a - b)[Math.floor(times.length * share)];

const p95 = (times: number[]): number => percentile(times, 0.95);

/** Typical time: ignores the odd GC pause or a busy test worker. */
const median = (times: number[]): number => percentile(times, 0.5);

/** A whole article analysed from scratch, as on opening it. */
let nextRun = 0;

const timeColdRuns = (runs: number): number[] =>
  Array.from({ length: runs }, () => {
    nextRun += 1;
    const blocks = buildArticle(nextRun);
    const start = performance.now();
    analyzeReadability(blocks);
    return performance.now() - start;
  });

/** One keystroke: one block's text changes, the rest are as before. */
const timeKeystrokes = (runs: number): number[] => {
  const blocks = buildArticle(-1);
  analyzeReadability(blocks);
  return Array.from({ length: runs }, (_, run) => {
    const edited = blocks.map((block, index) =>
      index === 10 ? { ...block, text: `${block.text} ${run}` } : block
    );
    const start = performance.now();
    analyzeReadability(edited);
    return performance.now() - start;
  });
};

describe("readability engine performance", () => {
  it("analyses a 3,000-word article", () => {
    expect(
      analyzeReadability(buildArticle(-2)).report.words
    ).toBeGreaterThanOrEqual(TARGET_WORDS);
  });

  it("reports within 300 ms of a pause even with nothing cached", () => {
    timeColdRuns(5);
    const cold = p95(timeColdRuns(40));

    expect(READABILITY_REPORT_DELAY_MS + cold).toBeLessThanOrEqual(
      RESULTS_BUDGET_MS
    );
    expect(cold).toBeLessThan(KEYSTROKE_BUDGET_MS);
  });

  it("re-analyses only the edited block on a keystroke", () => {
    timeKeystrokes(5);
    const keystrokes = timeKeystrokes(40);
    const cold = timeColdRuns(20);

    expect(p95(keystrokes)).toBeLessThan(KEYSTROKE_BUDGET_MS);
    // Medians: the cache must make a keystroke clearly cheaper than a full analysis.
    expect(median(keystrokes)).toBeLessThan(median(cold) / 3);
  });
});
