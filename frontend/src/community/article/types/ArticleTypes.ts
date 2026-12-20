import { JSONContent } from "@tiptap/react";

import { ArticleFont } from "~community/article/enums/ArticleFont";

export interface Article {
  id: number;
  projectId: number;
  title: string;
  /** TipTap document; null until the article is first edited. */
  contentJson: JSONContent | null;
  font: ArticleFont;
  updatedAt: string;
}

export interface GetArticleResponse {
  results: Article[];
}

export interface CreateArticlePayload {
  projectId: number;
}

export interface CreatedArticle {
  id: number;
  projectId: number;
  title: string;
  updatedAt: string;
}

export interface CreateArticleResponse {
  results: CreatedArticle[];
}

/** Autosave payload: only the fields that changed. */
export interface UpdateArticlePayload {
  title?: string;
  contentJson?: JSONContent;
  font?: ArticleFont;
}

export interface UpdateArticleVariables {
  id: number;
  payload: UpdateArticlePayload;
}

export interface UpdatedArticle {
  id: number;
  title: string;
  font: ArticleFont;
  updatedAt: string;
}

export interface UpdateArticleResponse {
  results: UpdatedArticle[];
}

/**
 * Edits kept in this browser until the server confirms them, so a crash, a closed tab or a
 * lost connection does not lose text. Only the fields that changed are present.
 */
export interface ArticleDraft {
  title?: string;
  contentJson?: JSONContent;
  /** The server's updatedAt the draft builds on. */
  baseUpdatedAt: string;
  /** When the draft last changed (ISO). */
  changedAt: string;
}
