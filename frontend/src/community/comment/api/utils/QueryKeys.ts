const ALL = ["comments"];

export const commentQueryKeys = {
  ALL,
  LIST: (projectId: number) => [...ALL, "list", projectId],
  THREAD: (id: number) => [...ALL, "thread", id]
};
