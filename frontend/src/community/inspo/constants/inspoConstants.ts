import {
  AddInspoFormData,
  InspoPieceType
} from "~community/inspo/types/InspoTypes";

/** Match the backend limits on CreateInspoPieceRequestDto. */
export const MAX_PIECE_TITLE_LENGTH = 300;
export const MAX_SOURCE_URL_LENGTH = 2048;
export const MAX_EXCERPT_LENGTH = 20000;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp"
];

/** Order of the type picker in "Add to Inspo". */
export const PIECE_TYPE_ORDER = [
  InspoPieceType.ARTICLE,
  InspoPieceType.IMAGE,
  InspoPieceType.VIDEO,
  InspoPieceType.LINK
];

export const ADD_INSPO_INITIAL_VALUES: AddInspoFormData = {
  type: InspoPieceType.ARTICLE,
  title: "",
  sourceUrl: "",
  siteName: "",
  excerpt: "",
  file: null
};

/** Graph layout, in px of the graph box. */
export const GRAPH_LAYOUT_TICKS = 300;
export const GRAPH_SEPARATION_PASSES = 60;
export const GRAPH_LINK_DISTANCE = 120;
export const GRAPH_REPULSION = -420;
/** A node's dot + two-line label block: matches w-[116px] in InspoGraph. */
export const GRAPH_LABEL_WIDTH = 116;
export const GRAPH_LABEL_HEIGHT = 60;
/** The hub's bigger dot makes its block taller. */
export const GRAPH_HUB_LABEL_HEIGHT = 70;
/** Space kept between two label blocks, and between a block and the box edge. */
export const GRAPH_LABEL_GAP = 8;
export const GRAPH_EDGE_GAP = 4;
/** Used until the box has been measured (first render, tests without ResizeObserver). */
export const GRAPH_DEFAULT_SIZE = { width: 300, height: 360 };

/** BroadcastChannel the web clipper uses to tell open Vault tabs that Inspo changed. */
export const INSPO_CHANGE_CHANNEL = "vault-inspo";
