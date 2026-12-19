import { InspoPiece, InspoPieceType } from "~community/inspo/types/InspoTypes";
import {
  HUB_KEY,
  computeGraphLayout
} from "~community/inspo/utils/graphLayout";
import {
  buildInsertContent,
  getSourceHost,
  getYouTubeVideoId
} from "~community/inspo/utils/inspoUtils";

const piece = (overrides: Partial<InspoPiece>): InspoPiece => ({
  id: 1,
  projectId: 1,
  type: InspoPieceType.LINK,
  title: "Slow web",
  sourceUrl: "https://example.com/slow",
  siteName: null,
  excerpt: null,
  hasImage: false,
  createdAt: "2026-12-08T10:00:00Z",
  ...overrides
});

describe("getYouTubeVideoId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?t=5", "dQw4w9WgXcQ"],
    ["https://youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"]
  ])("reads %s", (url, id) => {
    expect(getYouTubeVideoId(url)).toBe(id);
  });

  it("returns null for other links", () => {
    expect(getYouTubeVideoId("https://vimeo.com/1")).toBeNull();
  });
});

describe("getSourceHost", () => {
  it("drops www and the path", () => {
    expect(getSourceHost("https://www.robinsloan.com/notes/room")).toBe(
      "robinsloan.com"
    );
  });

  it("returns null for text that is not a URL", () => {
    expect(getSourceHost("not a url")).toBeNull();
  });
});

describe("buildInsertContent", () => {
  it("quotes an excerpt and credits its source with a link", () => {
    const content = buildInsertContent(
      piece({
        type: InspoPieceType.ARTICLE,
        excerpt: "The room where nothing is for sale."
      })
    );

    expect(content).toEqual([
      {
        type: "blockquote",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", text: "The room where nothing is for sale." }
            ]
          }
        ]
      },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "— " },
          {
            type: "text",
            text: "Slow web",
            marks: [
              { type: "link", attrs: { href: "https://example.com/slow" } }
            ]
          }
        ]
      }
    ]);
  });

  it("names an image without a source as plain text", () => {
    expect(
      buildInsertContent(
        piece({
          type: InspoPieceType.IMAGE,
          title: "Moodboard",
          sourceUrl: null
        })
      )
    ).toEqual([
      {
        type: "paragraph",
        content: [
          { type: "text", text: "— " },
          { type: "text", text: "Moodboard" }
        ]
      }
    ]);
  });
});

describe("computeGraphLayout", () => {
  const nodes = [1, 2, 3, 4].map((id) => ({
    id,
    type: InspoPieceType.LINK,
    title: `Piece ${id}`,
    isLinked: id <= 2
  }));

  it("centres the hub and keeps every node inside the margins", () => {
    const layout = computeGraphLayout(nodes);

    expect(layout[HUB_KEY]).toEqual({ x: 50, y: 50 });
    Object.values(layout).forEach((position) => {
      expect(position.x).toBeGreaterThanOrEqual(12 - 0.001);
      expect(position.x).toBeLessThanOrEqual(88 + 0.001);
      expect(position.y).toBeGreaterThanOrEqual(12 - 0.001);
      expect(position.y).toBeLessThanOrEqual(88 + 0.001);
    });
  });

  it("is deterministic", () => {
    expect(computeGraphLayout(nodes)).toEqual(computeGraphLayout(nodes));
  });

  it("places linked pieces nearer the hub than unlinked ones", () => {
    const layout = computeGraphLayout(nodes);
    const distance = (key: string) =>
      Math.hypot(layout[key].x - 50, layout[key].y - 50);

    expect(Math.max(distance("1"), distance("2"))).toBeLessThan(
      Math.min(distance("3"), distance("4"))
    );
  });
});
