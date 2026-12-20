/** Values match the backend InspoPieceType. */
export enum InspoPieceType {
  ARTICLE = "ARTICLE",
  IMAGE = "IMAGE",
  VIDEO = "VIDEO",
  LINK = "LINK"
}

export interface InspoGraphNode {
  id: number;
  type: InspoPieceType;
  title: string;
  /** Linked to the hub article. */
  isLinked: boolean;
}

export interface InspoGraph {
  nodes: InspoGraphNode[];
}

export interface InspoGraphResponse {
  results: InspoGraph[];
}

export interface InspoGraphParams {
  projectId: number;
  articleId: number;
}

export interface InspoPiece {
  id: number;
  projectId: number;
  type: InspoPieceType;
  title: string;
  sourceUrl: string | null;
  /** Site name read from the link when the piece was added; null for older pieces. */
  siteName: string | null;
  excerpt: string | null;
  isImageAvailable: boolean;
  createdAt: string;
}

export interface GetInspoPieceResponse {
  results: InspoPiece[];
}

export interface CreateInspoPiecePayload {
  projectId: number;
  type: InspoPieceType;
  title: string;
  sourceUrl: string;
  siteName: string;
  excerpt: string;
  file: File | null;
}

export interface CreatedInspoPiece {
  id: number;
  projectId: number;
  type: InspoPieceType;
  title: string;
}

export interface CreateInspoPieceResponse {
  results: CreatedInspoPiece[];
}

export interface UpdateInspoPieceVariables {
  id: number;
  projectId: number;
}

export interface UpdatedInspoPiece {
  id: number;
  projectId: number;
}

export interface UpdateInspoPieceResponse {
  results: UpdatedInspoPiece[];
}

/** A project a piece can be moved to. */
export interface InspoMoveTarget {
  id: number;
  name: string;
}

export interface CreateInspoLinkPayload {
  articleId: number;
  pieceId: number;
}

export interface CreateInspoLinkResponse {
  results: CreateInspoLinkPayload[];
}

export interface AddInspoFormData {
  type: InspoPieceType;
  title: string;
  sourceUrl: string;
  /** Filled from the link preview; sent with the piece. */
  siteName: string;
  excerpt: string;
  file: File | null;
}

/** Title and site name the server read from a public page. */
export interface LinkPreview {
  url: string;
  title: string;
  siteName: string;
  /** True when the page could not be read: the title is the URL itself. */
  isFallback: boolean;
}

export interface GetLinkPreviewResponse {
  results: LinkPreview[];
}

/** The graph box's measured size in px. */
export interface GraphSize {
  width: number;
  height: number;
}

/** A node's place in the graph box, in percent. */
export interface GraphPosition {
  x: number;
  y: number;
}
