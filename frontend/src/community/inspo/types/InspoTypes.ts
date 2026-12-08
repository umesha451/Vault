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
  excerpt: string | null;
  hasImage: boolean;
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
  excerpt: string;
  file: File | null;
}

/** A node's place in the graph box, in percent. */
export interface GraphPosition {
  x: number;
  y: number;
}
