import { JSONContent } from "@tiptap/react";

import { InspoPiece, InspoPieceType } from "~community/inspo/types/InspoTypes";

const YOUTUBE_ID_PATTERN =
  /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/;

/** The 11-character video id of a YouTube link, or null for any other URL. */
export const getYouTubeVideoId = (url: string): string | null => {
  const match = url.match(YOUTUBE_ID_PATTERN);
  return match ? match[1] : null;
};

/** "example.com" for "https://www.example.com/a/b", or null when the URL cannot be read. */
export const getSourceHost = (url: string): string | null => {
  if (!URL.canParse(url)) return null;
  return new URL(url).hostname.replace(/^www\./, "");
};

const linkOrText = (text: string, href: string | null): JSONContent =>
  href
    ? { type: "text", text, marks: [{ type: "link", attrs: { href } }] }
    : { type: "text", text };

/**
 * What "Insert into article" adds: an excerpt becomes a quote followed by its source;
 * other pieces become a line naming the piece, linked to its source.
 */
export const buildInsertContent = (piece: InspoPiece): JSONContent[] => {
  const source: JSONContent = {
    type: "paragraph",
    content: [
      { type: "text", text: "— " },
      linkOrText(piece.title, piece.sourceUrl)
    ]
  };

  if (piece.type === InspoPieceType.ARTICLE && piece.excerpt) {
    return [
      {
        type: "blockquote",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: piece.excerpt }]
          }
        ]
      },
      source
    ];
  }
  return [source];
};
