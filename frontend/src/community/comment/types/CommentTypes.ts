/** Values match the backend CommentTarget. */
export enum CommentTarget {
  ARTICLE = "ARTICLE",
  PIECE = "PIECE"
}

export interface CommentListItem {
  id: number;
  target: CommentTarget;
  articleId: number | null;
  pieceId: number | null;
  /** Title of the article or piece. */
  targetTitle: string;
  quote: string | null;
  body: string;
  authorId: number;
  replyCount: number;
  createdAt: string;
}

export interface CommentList {
  comments: CommentListItem[];
}

export interface CommentListResponse {
  results: CommentList[];
}

export interface CommentThreadReply {
  id: number;
  authorId: number;
  body: string;
  createdAt: string;
}

export interface CommentThread {
  id: number;
  target: CommentTarget;
  articleId: number | null;
  pieceId: number | null;
  quote: string | null;
  body: string;
  authorId: number;
  isResolved: boolean;
  createdAt: string;
  replies: CommentThreadReply[];
}

export interface GetCommentThreadResponse {
  results: CommentThread[];
}

/** Exactly one of articleId / pieceId. */
export type CreateCommentPayload =
  | { articleId: number; quote: string; body: string }
  | { pieceId: number; body: string };

export interface CreatedComment {
  id: number;
  target: CommentTarget;
  articleId: number | null;
  pieceId: number | null;
  quote: string | null;
  body: string;
  createdAt: string;
}

export interface CreateCommentResponse {
  results: CreatedComment[];
}

export interface CreateCommentReplyVariables {
  commentId: number;
  body: string;
}

export interface CreatedCommentReply {
  id: number;
  commentId: number;
  body: string;
  createdAt: string;
}

export interface CreateCommentReplyResponse {
  results: CreatedCommentReply[];
}

export interface CommentResolution {
  id: number;
  isResolved: boolean;
}

export interface CommentResolutionResponse {
  results: CommentResolution[];
}

/** A widget the CommentWidgets extension placed in the article; React fills it. */
export interface CommentWidget {
  key: string;
  kind: "BUBBLE" | "THREAD";
  commentId: number;
  /** Stack position of a bubble among the bubbles of its paragraph. */
  index: number;
}
