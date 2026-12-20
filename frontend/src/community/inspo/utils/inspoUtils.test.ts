import {
  GRAPH_HUB_LABEL_HEIGHT,
  GRAPH_LABEL_HEIGHT,
  GRAPH_LABEL_WIDTH
} from "~community/inspo/constants/inspoConstants";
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
  isImageAvailable: false,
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
  const makeNodes = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      type: InspoPieceType.LINK,
      title: `Piece ${index + 1}`,
      isLinked: index < 2
    }));
  const nodes = makeNodes(4);
  const box = { width: 300, height: 520 };

  /** Label blocks in px: GRAPH_LABEL_WIDTH x GRAPH_LABEL_HEIGHT (hub: GRAPH_HUB_LABEL_HEIGHT). */
  const blocks = (
    layout: Record<string, { x: number; y: number }>,
    size: { width: number; height: number }
  ) =>
    Object.entries(layout).map(([key, position]) => ({
      key,
      x: (position.x / 100) * size.width,
      y: (position.y / 100) * size.height,
      height: key === HUB_KEY ? GRAPH_HUB_LABEL_HEIGHT : GRAPH_LABEL_HEIGHT
    }));

  it("centres the hub", () => {
    expect(computeGraphLayout(nodes, box)[HUB_KEY]).toEqual({ x: 50, y: 50 });
  });

  it("is deterministic", () => {
    expect(computeGraphLayout(nodes, box)).toEqual(
      computeGraphLayout(nodes, box)
    );
  });

  it("places linked pieces nearer the hub than unlinked ones", () => {
    const layout = blocks(
      computeGraphLayout(nodes, { width: 600, height: 600 }),
      {
        width: 600,
        height: 600
      }
    );
    const distance = (key: string) => {
      const block = layout.find((item) => item.key === key);
      return block ? Math.hypot(block.x - 300, block.y - 300) : Infinity;
    };

    expect(Math.max(distance("1"), distance("2"))).toBeLessThan(
      Math.min(distance("3"), distance("4"))
    );
  });

  it.each([
    [2, 280, 360],
    [4, 280, 360],
    [6, 300, 520],
    [8, 300, 640],
    [12, 340, 760],
    [8, 640, 360],
    [12, 900, 420]
  ])(
    "keeps %i labels apart and inside a %ix%i px box",
    (count, width, height) => {
      const size = { width, height };
      const layout = blocks(computeGraphLayout(makeNodes(count), size), size);

      layout.forEach((block) => {
        expect(block.x - GRAPH_LABEL_WIDTH / 2).toBeGreaterThanOrEqual(-0.5);
        expect(block.x + GRAPH_LABEL_WIDTH / 2).toBeLessThanOrEqual(
          width + 0.5
        );
        expect(block.y - block.height / 2).toBeGreaterThanOrEqual(-0.5);
        expect(block.y + block.height / 2).toBeLessThanOrEqual(height + 0.5);
      });
      layout.forEach((a, i) =>
        layout.slice(i + 1).forEach((b) => {
          const overlaps =
            Math.abs(a.x - b.x) < GRAPH_LABEL_WIDTH - 0.5 &&
            Math.abs(a.y - b.y) < (a.height + b.height) / 2 - 0.5;
          expect({ pair: [a.key, b.key], overlaps }).toEqual({
            pair: [a.key, b.key],
            overlaps: false
          });
        })
      );
    }
  );
});
