import { ArticleFont } from "~community/article/enums/ArticleFont";
import { DraftResolution } from "~community/article/enums/DraftResolution";
import { Article, ArticleDraft } from "~community/article/types/ArticleTypes";
import {
  getDraftChanges,
  isSameJson,
  resolveArticleDraft,
  toSafeLinkHref
} from "~community/article/utils/articleUtils";

describe("toSafeLinkHref", () => {
  it.each([
    ["https://example.com/page", "https://example.com/page"],
    ["  http://example.com  ", "http://example.com"],
    ["example.com/slow-web", "https://example.com/slow-web"],
    ["mailto:me@example.com", "mailto:me@example.com"],
    ["HTTPS://EXAMPLE.COM", "HTTPS://EXAMPLE.COM"]
  ])("keeps web and mail links: %s", (value, expected) => {
    expect(toSafeLinkHref(value)).toBe(expected);
  });

  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "file:///etc/passwd",
    "vbscript:msgbox",
    "https://exa mple.com",
    "",
    "   "
  ])("refuses %p", (value) => {
    expect(toSafeLinkHref(value)).toBeNull();
  });
});

describe("isSameJson", () => {
  it("ignores object key order, as the database reorders keys", () => {
    expect(
      isSameJson(
        { type: "doc", content: [{ type: "text", text: "Hi", marks: [] }] },
        { content: [{ marks: [], text: "Hi", type: "text" }], type: "doc" }
      )
    ).toBe(true);
  });

  it.each([
    [{ a: 1 }, { a: 2 }],
    [{ a: 1 }, { a: 1, b: 2 }],
    [
      [1, 2],
      [2, 1]
    ],
    [{ a: null }, { a: {} }],
    [null, {}]
  ])("tells %p and %p apart", (a, b) => {
    expect(isSameJson(a, b)).toBe(false);
  });
});

describe("resolveArticleDraft", () => {
  const doc = (text: string) => ({
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text }] }]
  });
  const article: Article = {
    id: 1,
    projectId: 1,
    title: "Saved title",
    contentJson: doc("Saved text"),
    font: ArticleFont.SERIF,
    updatedAt: "2026-12-20T10:00:00.123456Z"
  };
  const draft = (overrides: Partial<ArticleDraft>): ArticleDraft => ({
    baseUpdatedAt: "2026-12-20T10:00:00.123Z",
    changedAt: "2026-12-20T10:00:30Z",
    ...overrides
  });

  it("has nothing to do without a draft", () => {
    expect(resolveArticleDraft(article, null)).toBe(DraftResolution.NONE);
  });

  it("drops a draft that matches the saved article", () => {
    expect(
      resolveArticleDraft(
        article,
        draft({ title: "Saved title", contentJson: doc("Saved text") })
      )
    ).toBe(DraftResolution.NONE);
  });

  it("restores unsaved text when the article has not changed since (micro vs milli seconds)", () => {
    expect(
      resolveArticleDraft(article, draft({ contentJson: doc("Lost text") }))
    ).toBe(DraftResolution.RESTORE);
    expect(resolveArticleDraft(article, draft({ title: "New title" }))).toBe(
      DraftResolution.RESTORE
    );
  });

  it("asks first when the article was saved elsewhere after the draft began", () => {
    expect(
      resolveArticleDraft(
        { ...article, updatedAt: "2026-12-20T11:00:00Z" },
        draft({ contentJson: doc("Lost text") })
      )
    ).toBe(DraftResolution.CONFLICT);
  });
});

describe("getDraftChanges", () => {
  it("returns only the fields the draft holds", () => {
    const base = { baseUpdatedAt: "x", changedAt: "y" };
    expect(getDraftChanges({ ...base, title: "T" })).toEqual({ title: "T" });
    expect(getDraftChanges(base)).toEqual({});
  });
});
