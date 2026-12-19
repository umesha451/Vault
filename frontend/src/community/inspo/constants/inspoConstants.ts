import {
  AddInspoFormData,
  InspoPieceType
} from "~community/inspo/types/InspoTypes";

/** Match the backend limits on CreateInspoPieceRequestDto. */
export const MAX_PIECE_TITLE_LENGTH = 300;
export const MAX_SOURCE_URL_LENGTH = 2048;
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

/** Graph layout: nodes keep inside this margin (percent of the box). */
export const GRAPH_MARGIN_PERCENT = 12;
export const GRAPH_LAYOUT_TICKS = 300;
export const GRAPH_LINK_DISTANCE = 120;
export const GRAPH_REPULSION = -420;
export const GRAPH_COLLIDE_RADIUS = 46;
