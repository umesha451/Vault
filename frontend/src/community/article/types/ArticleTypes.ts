import { JSONContent } from "@tiptap/react";

export interface Article {
  id: number;
  projectId: number;
  title: string;
  /** TipTap document; null until the article is first edited. */
  contentJson: JSONContent | null;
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
}

export interface UpdateArticleVariables {
  id: number;
  payload: UpdateArticlePayload;
}

export interface UpdatedArticle {
  id: number;
  title: string;
  updatedAt: string;
}

export interface UpdateArticleResponse {
  results: UpdatedArticle[];
}
