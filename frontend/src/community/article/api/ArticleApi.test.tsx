import { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";

import { useUpdateArticle } from "~community/article/api/ArticleApi";
import { articleQueryKeys } from "~community/article/api/utils/QueryKeys";
import { ArticleFont } from "~community/article/enums/ArticleFont";
import { Article } from "~community/article/types/ArticleTypes";
import authFetch from "~community/common/utils/axiosInterceptor";

jest.mock("~community/common/utils/axiosInterceptor", () => ({
  __esModule: true,
  default: { patch: jest.fn() }
}));

const patch = authFetch.patch as jest.Mock;

const cached: Article = {
  id: 1,
  projectId: 1,
  title: "Draft",
  contentJson: null,
  font: ArticleFont.SERIF,
  updatedAt: "2026-12-20T10:00:00Z"
};

const reply = (font: ArticleFont, updatedAt: string) => ({
  data: { results: [{ id: 1, title: "Draft", font, updatedAt }] }
});

describe("useUpdateArticle", () => {
  it("keeps a font change when an older autosave answers after it", async () => {
    const client = new QueryClient();
    client.setQueryData(articleQueryKeys.DETAIL(1), cached);
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(
      () => useUpdateArticle(jest.fn(), jest.fn()),
      { wrapper }
    );

    // The font change is answered first; the autosave sent before it answers later.
    patch.mockResolvedValueOnce(
      reply(ArticleFont.SANS, "2026-12-20T10:00:02Z")
    );
    await act(() =>
      result.current.mutateAsync({
        id: 1,
        payload: { font: ArticleFont.SANS }
      })
    );
    patch.mockResolvedValueOnce(
      reply(ArticleFont.SERIF, "2026-12-20T10:00:01Z")
    );
    await act(() =>
      result.current.mutateAsync({
        id: 1,
        payload: { contentJson: { type: "doc" } }
      })
    );

    await waitFor(() =>
      expect(
        client.getQueryData<Article>(articleQueryKeys.DETAIL(1))
      ).toMatchObject({ font: ArticleFont.SANS, contentJson: { type: "doc" } })
    );
  });
});
