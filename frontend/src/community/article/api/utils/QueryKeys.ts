const ALL = ["articles"];

export const articleQueryKeys = {
  ALL,
  DETAIL: (id: number) => [...ALL, "detail", id]
};
