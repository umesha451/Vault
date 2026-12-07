import {
  BE_VERBS,
  HARD_GRADE,
  IRREGULAR_PARTICIPLES,
  MIN_WORDS_TO_FLAG,
  NOT_ADVERBS,
  NOT_PASSIVE,
  OPENING_WORDS,
  SIMPLER_WORDS,
  VERY_HARD_GRADE,
  WEAKENERS,
  WORDS_PER_MINUTE
} from "~community/readability/constants/readabilityConstants";
import {
  Highlight,
  IssueExample,
  IssueKind,
  IssueSummary,
  ReadabilityAnalysis,
  TextBlock
} from "~community/readability/types/ReadabilityTypes";

/**
 * In-app readability checks (Hemingway has no API). Shared by the editor highlight
 * extension and its tests; the report it returns feeds the Readability panel.
 */

interface Word {
  start: number;
  end: number;
  text: string;
  letters: number;
}

interface Sentence {
  start: number;
  end: number;
  words: Word[];
}

interface Finding {
  from: number;
  to: number;
  example: IssueExample;
}

const WORD_PATTERN = /[A-Za-z0-9]+(?:['’][A-Za-z]+)*(?:-[A-Za-z0-9]+)*/g;
const SENTENCE_END_PATTERN = /[.!?]+["'”’)\]]*(?=\s|$)/g;
const NON_LETTER_PATTERN = /[^A-Za-z0-9]/g;

const escapeRegExp = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SIMPLER_WORD_PATTERNS = Object.entries(SIMPLER_WORDS).map(
  ([phrase, replacement]) => ({
    pattern: new RegExp(
      `\\b${escapeRegExp(phrase).replace(/ /g, "\\s+")}\\b`,
      "gi"
    ),
    replacement
  })
);

const PASSIVE_PATTERN = new RegExp(
  `\\b(?:${BE_VERBS.join("|")})\\s+(?:[A-Za-z]+ly\\s+)?([A-Za-z]+ed|${IRREGULAR_PARTICIPLES.join("|")})\\b`,
  "gi"
);

const WEAKENER_SET = new Set(WEAKENERS);
const NOT_ADVERB_SET = new Set(NOT_ADVERBS);
const NOT_PASSIVE_SET = new Set(NOT_PASSIVE);

/** Automated Readability Index. */
const getAri = (letters: number, words: number, sentences: number): number =>
  4.71 * (letters / words) + 0.5 * (words / sentences) - 21.43;

const findWords = (text: string, offset: number): Word[] =>
  Array.from(text.matchAll(WORD_PATTERN), (match) => ({
    start: offset + match.index,
    end: offset + match.index + match[0].length,
    text: match[0],
    letters: match[0].replace(NON_LETTER_PATTERN, "").length
  }));

const splitSentences = (text: string): Sentence[] => {
  const sentences: Sentence[] = [];
  const addSentence = (start: number, end: number): void => {
    const slice = text.slice(start, end);
    const words = findWords(slice, start);
    if (words.length === 0) return;
    sentences.push({
      start: start + (slice.length - slice.trimStart().length),
      end: start + slice.trimEnd().length,
      words
    });
  };

  let start = 0;
  for (const match of text.matchAll(SENTENCE_END_PATTERN)) {
    const end = match.index + match[0].length;
    addSentence(start, end);
    start = end;
  }
  addSentence(start, text.length);
  return sentences;
};

const getOpening = (text: string, sentence: Sentence): string => {
  const lastWord =
    sentence.words[Math.min(OPENING_WORDS, sentence.words.length) - 1];
  return text.slice(sentence.start, lastWord.end);
};

const findAdverbs = (words: Word[], pos: number): Finding[] =>
  words.flatMap((word) => {
    const lower = word.text.toLowerCase();
    const isWeakener = WEAKENER_SET.has(lower);
    const isAdverb =
      lower.length > 4 && lower.endsWith("ly") && !NOT_ADVERB_SET.has(lower);
    if (!isWeakener && !isAdverb) return [];
    return [
      {
        from: pos + word.start,
        to: pos + word.end,
        example: { kind: IssueKind.ADVERB, word: word.text, isWeakener }
      }
    ];
  });

const findSimplerWords = (text: string, pos: number): Finding[] =>
  SIMPLER_WORD_PATTERNS.flatMap(({ pattern, replacement }) =>
    Array.from(text.matchAll(pattern), (match) => ({
      from: pos + match.index,
      to: pos + match.index + match[0].length,
      example: {
        kind: IssueKind.SIMPLER_WORD as const,
        word: match[0],
        replacement
      }
    }))
  ).sort((a, b) => a.from - b.from);

const findPassives = (text: string, pos: number): Finding[] =>
  Array.from(text.matchAll(PASSIVE_PATTERN))
    .filter((match) => !NOT_PASSIVE_SET.has(match[1].toLowerCase()))
    .map((match) => ({
      from: pos + match.index,
      to: pos + match.index + match[0].length,
      example: { kind: IssueKind.PASSIVE as const, phrase: match[0] }
    }));

const ISSUE_ORDER = [
  IssueKind.VERY_HARD,
  IssueKind.HARD,
  IssueKind.SIMPLER_WORD,
  IssueKind.ADVERB,
  IssueKind.PASSIVE
];

export const analyzeReadability = (
  blocks: TextBlock[]
): ReadabilityAnalysis => {
  const findings: Record<IssueKind, Finding[]> = {
    [IssueKind.VERY_HARD]: [],
    [IssueKind.HARD]: [],
    [IssueKind.SIMPLER_WORD]: [],
    [IssueKind.ADVERB]: [],
    [IssueKind.PASSIVE]: []
  };
  let totalWords = 0;
  let totalLetters = 0;
  let totalSentences = 0;
  let paragraphs = 0;

  for (const block of blocks) {
    const sentences = splitSentences(block.text);
    if (sentences.length === 0) continue;
    paragraphs += 1;

    for (const sentence of sentences) {
      const wordCount = sentence.words.length;
      const letters = sentence.words.reduce(
        (sum, word) => sum + word.letters,
        0
      );
      totalWords += wordCount;
      totalLetters += letters;
      totalSentences += 1;

      if (wordCount < MIN_WORDS_TO_FLAG) continue;
      const grade = getAri(letters, wordCount, 1);
      const range = {
        from: block.pos + sentence.start,
        to: block.pos + sentence.end
      };
      const opening = getOpening(block.text, sentence);
      if (grade >= VERY_HARD_GRADE) {
        findings[IssueKind.VERY_HARD].push({
          ...range,
          example: { kind: IssueKind.VERY_HARD, opening, wordCount }
        });
      } else if (grade >= HARD_GRADE) {
        findings[IssueKind.HARD].push({
          ...range,
          example: { kind: IssueKind.HARD, opening }
        });
      }
    }

    const words = sentences.flatMap((sentence) => sentence.words);
    findings[IssueKind.ADVERB].push(...findAdverbs(words, block.pos));
    findings[IssueKind.SIMPLER_WORD].push(
      ...findSimplerWords(block.text, block.pos)
    );
    findings[IssueKind.PASSIVE].push(...findPassives(block.text, block.pos));
  }

  const issues: IssueSummary[] = ISSUE_ORDER.map((kind) => {
    const first = findings[kind][0];
    return {
      kind,
      count: findings[kind].length,
      example: first ? first.example : null
    };
  });

  const highlights: Highlight[] = ISSUE_ORDER.flatMap((kind) =>
    findings[kind].map(({ from, to }) => ({ from, to, kind }))
  );

  return {
    report: {
      grade:
        totalWords > 0
          ? Math.max(
              0,
              Math.round(getAri(totalLetters, totalWords, totalSentences))
            )
          : null,
      words: totalWords,
      sentences: totalSentences,
      paragraphs,
      readingMinutes: Math.ceil(totalWords / WORDS_PER_MINUTE),
      issues
    },
    highlights
  };
};
