const ALL = ["inspo"];

export const inspoQueryKeys = {
  ALL,
  GRAPHS: [...ALL, "graph"],
  GRAPH: (projectId: number, articleId: number) => [
    ...ALL,
    "graph",
    projectId,
    articleId
  ],
  PIECE: (id: number) => [...ALL, "piece", id]
};
