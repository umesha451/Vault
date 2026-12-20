import { render, screen } from "@testing-library/react";

import ReadabilityPanel from "~community/readability/components/organisms/ReadabilityPanel/ReadabilityPanel";
import { useReadabilityStore } from "~community/readability/store/readabilityStore";
import { analyzeReadability } from "~community/readability/utils/readabilityEngine";

const ARTICLE_ID = 4;

const LABELS = {
  VERY_HARD: "Very hard to read",
  HARD: "Hard to read",
  SIMPLER_WORD: "Simpler word",
  ADVERB: "Adverbs and weakeners",
  PASSIVE: "Passive voice"
};

/** The colour square drawn just before an issue's label. */
const squareOf = (label: string): Element | null =>
  screen.getByText(label).previousElementSibling;

beforeEach(() => {
  const { report } = analyzeReadability([
    {
      pos: 1,
      text: "We should utilize fewer scripts. It is really a question of respect. The page was built by a team that had never once considered how many people would give up waiting for the many scripts, fonts and images to load on a slow connection."
    }
  ]);
  useReadabilityStore.getState().setReadabilityReport(ARTICLE_ID, report);
});

describe("ReadabilityPanel colour squares", () => {
  it("shows each issue's colour while highlights are on", () => {
    render(<ReadabilityPanel articleId={ARTICLE_ID} isHighlightOn />);

    expect(squareOf(LABELS.VERY_HARD)).toHaveClass("bg-issue-red");
    expect(squareOf(LABELS.HARD)).toHaveClass("bg-issue-yellow");
    expect(squareOf(LABELS.SIMPLER_WORD)).toHaveClass("bg-issue-purple");
    expect(squareOf(LABELS.ADVERB)).toHaveClass("bg-issue-blue");
    expect(squareOf(LABELS.PASSIVE)).toHaveClass("bg-issue-off");
  });

  it("turns every square grey when highlights are off; labels, counts and fixes stay", () => {
    render(<ReadabilityPanel articleId={ARTICLE_ID} isHighlightOn={false} />);

    Object.values(LABELS).forEach((label) => {
      expect(screen.getByText(label)).toBeVisible();
      const square = squareOf(label);
      expect(square).toHaveClass("bg-issue-off");
      expect(square).not.toHaveClass(
        "bg-issue-red",
        "bg-issue-yellow",
        "bg-issue-purple",
        "bg-issue-blue"
      );
      expect(square).toHaveAttribute("aria-hidden", "true");
    });
    expect(screen.getByText("“utilize” → “use”")).toBeInTheDocument();
    expect(
      screen.getByText("“really” adds nothing. Cut it.")
    ).toBeInTheDocument();
  });
});
