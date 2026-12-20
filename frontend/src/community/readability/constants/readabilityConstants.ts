/**
 * The panel's report waits for a pause this long after the last edit. Highlights in the
 * text update on every keystroke. Kept under the PRD budget of 300 ms after a pause.
 */
export const READABILITY_REPORT_DELAY_MS = 200;

/** Text blocks whose analysis is kept between keystrokes (a long article has a few hundred). */
export const BLOCK_CACHE_SIZE = 2000;

/** A sentence at or above this grade is "hard to read". */
export const HARD_GRADE = 10;

/** A sentence at or above this grade is "very hard to read". */
export const VERY_HARD_GRADE = 14;

/** Shorter sentences are never flagged: ARI is noisy on a handful of words. */
export const MIN_WORDS_TO_FLAG = 8;

/** Grades at or below this are the target ("aim for 9 or lower"). */
export const TARGET_GRADE = 9;

/** Grades at or below this read as "Great". */
export const GREAT_GRADE = 6;

/** Average adult silent reading speed. */
export const WORDS_PER_MINUTE = 238;

/** Words in a sentence opening quoted by the fixes ("Shorten “Every page we…”"). */
export const OPENING_WORDS = 4;

/** Words that add nothing; the fix is to cut them. */
export const WEAKENERS = [
  "really",
  "very",
  "just",
  "quite",
  "rather",
  "somewhat",
  "actually",
  "basically",
  "simply",
  "literally",
  "totally",
  "extremely",
  "truly",
  "fairly"
];

/** Words ending in -ly that are not adverbs. */
export const NOT_ADVERBS = [
  "only",
  "early",
  "family",
  "reply",
  "apply",
  "supply",
  "rely",
  "ally",
  "belly",
  "bully",
  "jelly",
  "holy",
  "ugly",
  "silly",
  "lovely",
  "lonely",
  "friendly",
  "likely",
  "unlikely",
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "italy",
  "july",
  "fly",
  "imply",
  "comply",
  "multiply",
  "assembly",
  "anomaly",
  "butterfly",
  "curly",
  "elderly",
  "costly",
  "deadly",
  "lively",
  "orderly",
  "scholarly",
  "worldly",
  "sly",
  "wily"
];

/** Wordy or formal phrases and their plain replacements (lower case). */
export const SIMPLER_WORDS: Record<string, string> = {
  utilize: "use",
  utilise: "use",
  utilization: "use",
  "in order to": "to",
  approximately: "about",
  commence: "start",
  commenced: "started",
  demonstrate: "show",
  demonstrates: "shows",
  facilitate: "help",
  purchase: "buy",
  sufficient: "enough",
  subsequently: "later",
  additional: "more",
  assist: "help",
  assistance: "help",
  endeavor: "try",
  endeavour: "try",
  terminate: "end",
  obtain: "get",
  numerous: "many",
  individuals: "people",
  "prior to": "before",
  regarding: "about",
  "with regard to": "about",
  "in regard to": "about",
  "a number of": "some",
  "the majority of": "most",
  "at this point in time": "now",
  "at the present time": "now",
  "due to the fact that": "because",
  "in the event that": "if",
  "in spite of the fact that": "although",
  "for the purpose of": "for",
  "has the ability to": "can",
  "is able to": "can",
  modify: "change",
  initiate: "start",
  implement: "carry out",
  indicate: "show",
  inform: "tell",
  objective: "aim",
  optimum: "best",
  possess: "have",
  request: "ask",
  require: "need",
  requires: "needs",
  transmit: "send",
  visualize: "see",
  accompany: "go with",
  accomplish: "do",
  acquire: "get",
  adequate: "enough",
  anticipate: "expect",
  ascertain: "find out",
  attempt: "try",
  beneficial: "helpful",
  component: "part",
  consequently: "so",
  constitute: "make up",
  equivalent: "equal",
  expedite: "hurry",
  frequently: "often",
  "in addition": "also",
  nevertheless: "still",
  perceive: "see",
  proficiency: "skill",
  remainder: "rest",
  "with the exception of": "except"
};

export const BE_VERBS = [
  "am",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being"
];

/** Past participles that do not end in -ed. */
export const IRREGULAR_PARTICIPLES = [
  "awoken",
  "been",
  "beaten",
  "become",
  "begun",
  "bent",
  "bitten",
  "blown",
  "broken",
  "brought",
  "built",
  "bought",
  "caught",
  "chosen",
  "come",
  "cut",
  "dealt",
  "done",
  "drawn",
  "driven",
  "eaten",
  "fallen",
  "fed",
  "felt",
  "fought",
  "found",
  "forgiven",
  "forgotten",
  "frozen",
  "given",
  "gone",
  "grown",
  "heard",
  "hidden",
  "held",
  "hit",
  "hurt",
  "kept",
  "known",
  "laid",
  "led",
  "left",
  "lent",
  "lost",
  "made",
  "meant",
  "met",
  "paid",
  "put",
  "read",
  "ridden",
  "rung",
  "run",
  "said",
  "seen",
  "sent",
  "set",
  "shaken",
  "shown",
  "shut",
  "sold",
  "sought",
  "spent",
  "spoken",
  "spread",
  "stolen",
  "struck",
  "sung",
  "sunk",
  "taken",
  "taught",
  "thought",
  "thrown",
  "told",
  "torn",
  "understood",
  "upset",
  "woken",
  "won",
  "worn",
  "written"
];

/** Adjectives ending in -ed that follow "be" without being passive. */
export const NOT_PASSIVE = [
  "tired",
  "bored",
  "interested",
  "excited",
  "worried",
  "scared",
  "pleased",
  "married",
  "supposed",
  "concerned",
  "involved",
  "related",
  "based",
  "dedicated",
  "prepared",
  "determined",
  "allowed",
  "aged",
  "naked",
  "wicked",
  "sacred",
  "beloved",
  "learned",
  "crooked",
  "rugged"
];
