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

export interface UpdateProjectVariables {
  id: number;
  payload: { name: string };
}

export interface UpdatedProject {
  id: number;
  name: string;
}

export interface UpdateProjectResponse {
  results: UpdatedProject[];
}

export interface ProjectNameFormData {
  name: string;
}
