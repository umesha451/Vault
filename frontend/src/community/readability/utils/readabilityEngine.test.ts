import {
  IssueKind,
  TextBlock
} from "~community/readability/types/ReadabilityTypes";
import { analyzeReadability } from "~community/readability/utils/readabilityEngine";

/** Blocks laid out like a ProseMirror doc: each paragraph starts 2 positions after the last. */
const toBlocks = (paragraphs: string[]): TextBlock[] => {
  let pos = 1;
  return paragraphs.map((text) => {
    const block = { text, pos };
    pos += text.length + 2;
    return block;
  });
};

const highlightedText = (paragraphs: string[], kind: IssueKind): string[] => {
  const blocks = toBlocks(paragraphs);
  return analyzeReadability(blocks)
    .highlights.filter((item) => item.kind === kind)
    .map((item) => {
      const block = blocks.find(
        (candidate) =>
          item.from >= candidate.pos &&
          item.to <= candidate.pos + candidate.text.length
      );
      return block
        ? block.text.slice(item.from - block.pos, item.to - block.pos)
        : "";
    });
};

const issue = (paragraphs: string[], kind: IssueKind) =>
  analyzeReadability(toBlocks(paragraphs)).report.issues.find(
    (item) => item.kind === kind
  );

const DESIGN_ARTICLE = [
  "Every page we open today arrives with a small army of trackers, pop-ups and autoplaying videos that compete for a few seconds of our attention. Most of it is noise.",
  "The early web felt different. Pages loaded, you read them, and you left. Somewhere along the way we decided that the goal of a website was not to be read but to be engaged with, which meant optimising every pixel for the metric that the business happened to be tracking that quarter.",
  "A slower web would utilize fewer scripts and trust readers more. Robin Sloan calls this “the room where nothing is for sale.”",
  "It is really a question of respect: for the reader’s time, and for the writer’s work."
];

describe("analyzeReadability", () => {
  it("returns an empty report for empty text", () => {
    const { report, highlights } = analyzeReadability(toBlocks(["", "  "]));

    expect(report.grade).toBeNull();
    expect(report.words).toBe(0);
    expect(report.sentences).toBe(0);
    expect(report.paragraphs).toBe(0);
    expect(report.readingMinutes).toBe(0);
    expect(highlights).toHaveLength(0);
    expect(report.issues.map((item) => item.count)).toEqual([0, 0, 0, 0, 0]);
  });

  it("counts words, sentences, paragraphs and reading time", () => {
    const { report } = analyzeReadability(toBlocks(DESIGN_ARTICLE));

    expect(report.paragraphs).toBe(4);
    expect(report.sentences).toBe(8);
    expect(report.words).toBe(120);
    expect(report.readingMinutes).toBe(1);
    expect(report.grade).toEqual(expect.any(Number));
  });

  it("flags the design's long sentences as hard and very hard", () => {
    expect(highlightedText(DESIGN_ARTICLE, IssueKind.HARD)).toEqual([
      "Every page we open today arrives with a small army of trackers, pop-ups and autoplaying videos that compete for a few seconds of our attention."
    ]);
    expect(highlightedText(DESIGN_ARTICLE, IssueKind.VERY_HARD)).toEqual([
      "Somewhere along the way we decided that the goal of a website was not to be read but to be engaged with, which meant optimising every pixel for the metric that the business happened to be tracking that quarter."
    ]);
  });

  it("gives the opening words and length of the first very hard sentence", () => {
    expect(issue(DESIGN_ARTICLE, IssueKind.VERY_HARD)).toEqual({
      kind: IssueKind.VERY_HARD,
      count: 1,
      example: {
        kind: IssueKind.VERY_HARD,
        opening: "Somewhere along the way",
        wordCount: 39
      }
    });
  });

  it("never flags short sentences, however long their words", () => {
    expect(
      highlightedText(
        [
          "Incomprehensibilities notwithstanding, internationalization prevails."
        ],
        IssueKind.VERY_HARD
      )
    ).toEqual([]);
  });

  it("suggests simpler words, including phrases", () => {
    expect(highlightedText(DESIGN_ARTICLE, IssueKind.SIMPLER_WORD)).toEqual([
      "utilize"
    ]);
    expect(
      highlightedText(
        ["We left early in order to commence work."],
        IssueKind.SIMPLER_WORD
      )
    ).toEqual(["in order to", "commence"]);
    expect(issue(DESIGN_ARTICLE, IssueKind.SIMPLER_WORD)!.example).toEqual({
      kind: IssueKind.SIMPLER_WORD,
      word: "utilize",
      replacement: "use"
    });
  });

  it("flags weakeners and -ly adverbs but not -ly nouns and adjectives", () => {
    expect(highlightedText(DESIGN_ARTICLE, IssueKind.ADVERB)).toEqual([
      "really"
    ]);
    expect(
      highlightedText(
        ["She quickly read the only daily report from her family, very early."],
        IssueKind.ADVERB
      )
    ).toEqual(["quickly", "very"]);
    expect(issue(DESIGN_ARTICLE, IssueKind.ADVERB)!.example).toEqual({
      kind: IssueKind.ADVERB,
      word: "really",
      isWeakener: true
    });
  });

  it("flags passive voice with regular and irregular participles", () => {
    expect(
      highlightedText(
        [
          "The letter was written by Ada. The bug was quickly fixed. She was tired."
        ],
        IssueKind.PASSIVE
      )
    ).toEqual(["was written", "was quickly fixed"]);
    expect(highlightedText(DESIGN_ARTICLE, IssueKind.PASSIVE)).toEqual([
      "be read",
      "be engaged"
    ]);
  });

  it("maps highlights to document positions per block", () => {
    const blocks = toBlocks(["First one.", "It is very good."]);
    const adverb = analyzeReadability(blocks).highlights.find(
      (item) => item.kind === IssueKind.ADVERB
    );

    expect(adverb).toEqual({
      from: blocks[1].pos + 6,
      to: blocks[1].pos + 10,
      kind: IssueKind.ADVERB
    });
  });

  it("keeps a decimal number inside one sentence", () => {
    const { report } = analyzeReadability(
      toBlocks(["The ratio rose to 3.5 last year. Then it fell."])
    );
    expect(report.sentences).toBe(2);
  });
});
