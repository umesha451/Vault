export interface ProjectTreeArticle {
  id: number;
  title: string;
}

export interface ProjectTreeProject {
  id: number;
  name: string;
  articles: ProjectTreeArticle[];
}

export interface ProjectTree {
  projects: ProjectTreeProject[];
}

export interface ProjectTreeResponse {
  results: ProjectTree[];
}

export interface CreateProjectPayload {
  name: string;
}

export interface CreatedProject {
  id: number;
  name: string;
  createdAt: string;
}

export interface CreateProjectResponse {
  results: CreatedProject[];
}

export interface NewProjectFormData {
  name: string;
}
