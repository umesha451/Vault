import { FC } from "react";

import useTranslator from "~community/common/hooks/useTranslator";
import {
  GREAT_GRADE,
  TARGET_GRADE,
  VERY_HARD_GRADE
} from "~community/readability/constants/readabilityConstants";
import useReadabilityReport from "~community/readability/hooks/useReadabilityReport";
import {
  IssueExample,
  IssueKind,
  IssueSummary
} from "~community/readability/types/ReadabilityTypes";

const SQUARE_CLASS: Record<IssueKind, string> = {
  [IssueKind.VERY_HARD]: "bg-issue-red",
  [IssueKind.HARD]: "bg-issue-yellow",
  [IssueKind.SIMPLER_WORD]: "bg-issue-purple",
  [IssueKind.ADVERB]: "bg-issue-blue",
  [IssueKind.PASSIVE]: "bg-issue-off"
};

const SENTENCE_KINDS = [IssueKind.VERY_HARD, IssueKind.HARD];

const getVerdictKey = (grade: number): string => {
  if (grade <= GREAT_GRADE) return "verdictGreat";
  if (grade <= TARGET_GRADE) return "verdictGood";
  if (grade < VERY_HARD_GRADE) return "verdictFair";
  return "verdictHard";
};

interface Props {
  /** Article shown in the editor, or null when none is open. */
  articleId: number | null;
  /** Mirrors the toolbar's highlight toggle: colour squares turn grey when off. */
  isHighlightOn: boolean;
}

/** Readability report for an article: grade, statistics and issues with fixes. */
const ReadabilityPanel: FC<Props> = ({ articleId, isHighlightOn }) => {
  const translateText = useTranslator("readabilityModule", "panel");
  const issueText = useTranslator("readabilityModule", "issues");
  const fixText = useTranslator("readabilityModule", "fixes");
  const report = useReadabilityReport(articleId);

  const getFix = (example: IssueExample): string => {
    switch (example.kind) {
      case IssueKind.VERY_HARD:
        return fixText(["veryHard"], {
          opening: example.opening,
          count: example.wordCount
        });
      case IssueKind.HARD:
        return fixText(["hard"], { opening: example.opening });
      case IssueKind.SIMPLER_WORD:
        return fixText(["simplerWord"], {
          word: example.word,
          replacement: example.replacement
        });
      case IssueKind.ADVERB:
        return fixText([example.isWeakener ? "weakener" : "adverb"], {
          word: example.word
        });
      case IssueKind.PASSIVE:
        return fixText(["passive"], { phrase: example.phrase });
    }
  };

  const getCount = (issue: IssueSummary, sentences: number): string =>
    SENTENCE_KINDS.includes(issue.kind)
      ? translateText(["countOfSentences"], {
          count: issue.count,
          total: sentences
        })
      : String(issue.count);

  if (!report || report.grade === null) {
    return (
      <p className="m-0 flex flex-1 items-center justify-center p-6 text-center text-label text-text-faint">
        {translateText([report ? "noText" : "noArticle"])}
      </p>
    );
  }

  const stats = [
    { value: String(report.words), label: translateText(["words"]) },
    { value: String(report.sentences), label: translateText(["sentences"]) },
    { value: String(report.paragraphs), label: translateText(["paragraphs"]) },
    {
      value: translateText(["minutes"], { count: report.readingMinutes }),
      label: translateText(["readingTime"])
    }
  ];

  return (
    <div className="flex min-h-0 flex-[1_1_0] flex-col gap-4 overflow-y-auto p-4 max-wide:flex-auto">
      <div className="flex items-baseline gap-2.5">
        <span className="text-title font-semibold whitespace-nowrap text-text-strong">
          {translateText(["grade"], { grade: report.grade })}
        </span>
        <span className="text-text-soft">
          {translateText([getVerdictKey(report.grade)])}
        </span>
      </div>

      <dl
        aria-label={translateText(["statsLabel"])}
        className="m-0 grid grid-cols-2 gap-2"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col-reverse rounded-lg bg-card px-3 py-2.5"
          >
            <dt className="text-caption text-text-muted">{stat.label}</dt>
            <dd className="m-0 text-article font-semibold">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-2">
        <h3 className="m-0 text-caption font-normal tracking-[0.06em] text-text-muted uppercase">
          {translateText(["issuesHeading"])}
        </h3>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {report.issues.map((issue) => (
            <li
              key={issue.kind}
              className="flex flex-col gap-1 rounded-lg bg-card px-3 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={[
                    "size-2.5 flex-none rounded-[3px]",
                    isHighlightOn ? SQUARE_CLASS[issue.kind] : "bg-issue-off"
                  ].join(" ")}
                />
                <span className="flex-1">{issueText([issue.kind])}</span>
                <span className="text-text-muted">
                  {getCount(issue, report.sentences)}
                </span>
              </div>
              {issue.example && (
                <span className="pl-5 text-label text-text-muted">
                  {getFix(issue.example)}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default ReadabilityPanel;
