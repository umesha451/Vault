import { ReactNode } from "react";

import {
  QueryClient,
  QueryClientProvider,
  onlineManager
} from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";

import { SaveStatus } from "~community/article/enums/SaveStatus";
import useArticleAutosave from "~community/article/hooks/useArticleAutosave";
import { useArticleDraftStore } from "~community/article/store/articleDraftStore";
import { useArticleStore } from "~community/article/store/articleStore";
import { useToastStore } from "~community/common/store/toastStore";
import authFetch from "~community/common/utils/axiosInterceptor";

jest.mock("~community/common/utils/axiosInterceptor", () => ({
  __esModule: true,
  default: { patch: jest.fn() }
}));

const patch = authFetch.patch as jest.Mock;
const ARTICLE_ID = 9;
const SAVED_AT = "2026-12-20T10:00:00Z";

const saved = (updatedAt: string) =>
  Promise.resolve({
    data: { results: [{ id: ARTICLE_ID, title: "T", updatedAt }] }
  });
const networkError = () => Promise.reject({ message: "Network Error" });

const draft = () =>
  useArticleDraftStore.getState().draftsByArticleId[ARTICLE_ID];
const status = () =>
  useArticleStore.getState().saveStatusByArticleId[ARTICLE_ID];

const renderAutosave = () => {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } }
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useArticleAutosave(ARTICLE_ID, SAVED_AT), {
    wrapper
  });
};

/** Moves fake time on and lets resolved saves run their callbacks. */
const advance = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
    await Promise.resolve();
  });
  await act(async () => {
    await Promise.resolve();
  });
};

beforeEach(() => {
  jest.useFakeTimers();
  patch.mockReset();
  useArticleDraftStore.getState().removeAllDrafts();
  localStorage.clear();
  useToastStore.setState({ toast: null });
});

afterEach(() => {
  jest.useRealTimers();
});

describe("useArticleAutosave draft cache", () => {
  it("writes typing to the local draft within 300 ms, before the save", async () => {
    patch.mockReturnValue(new Promise(() => {}));
    const { result } = renderAutosave();

    act(() => result.current.scheduleSave({ title: "First words" }));
    expect(draft()).toBeUndefined();

    await advance(300);
    expect(draft()).toMatchObject({
      title: "First words",
      baseUpdatedAt: SAVED_AT
    });
    expect(patch).not.toHaveBeenCalled();
    expect(
      JSON.parse(localStorage.getItem("vault-article-drafts") as string).state
        .draftsByArticleId[ARTICLE_ID].title
    ).toBe("First words");
  });

  it("keeps writing the draft during steady typing (throttled, not debounced)", async () => {
    patch.mockReturnValue(new Promise(() => {}));
    const { result } = renderAutosave();

    for (let i = 1; i <= 10; i += 1) {
      act(() => result.current.scheduleSave({ title: `Word ${i}` }));
      await advance(100);
    }

    // 1 s of typing with no pause: the save has not gone yet, the draft is ≤ 300 ms behind.
    expect(patch).not.toHaveBeenCalled();
    expect(["Word 8", "Word 9", "Word 10"]).toContain(draft().title);
  });

  it("removes the draft once the server has the latest change", async () => {
    patch.mockImplementation(() => saved("2026-12-20T10:00:05Z"));
    const { result } = renderAutosave();

    act(() => result.current.scheduleSave({ title: "Done" }));
    await advance(1000);

    expect(patch).toHaveBeenCalledWith(
      "/v1/articles/9",
      { title: "Done" },
      { timeout: 10000 }
    );
    expect(draft()).toBeUndefined();
    expect(status()).toBe(SaveStatus.SAVED);
  });

  it("keeps and rebases the draft when newer typing is not saved yet", async () => {
    let resolveFirst: (value: unknown) => void = () => {};
    patch.mockImplementationOnce(
      () => new Promise((resolve) => (resolveFirst = resolve))
    );
    patch.mockImplementation(() => new Promise(() => {}));
    const { result } = renderAutosave();

    act(() => result.current.scheduleSave({ title: "One" }));
    await advance(1000);
    act(() => result.current.scheduleSave({ title: "One two" }));
    await advance(300);
    await act(async () => {
      resolveFirst({
        data: {
          results: [
            { id: ARTICLE_ID, title: "One", updatedAt: "2026-12-20T10:00:09Z" }
          ]
        }
      });
    });

    expect(draft()).toMatchObject({
      title: "One two",
      baseUpdatedAt: "2026-12-20T10:00:09Z"
    });
  });

  it("keeps the draft when saving fails, shows one toast, and retries on its own", async () => {
    patch.mockImplementation(networkError);
    const { result } = renderAutosave();

    act(() => result.current.scheduleSave({ title: "Offline words" }));
    await advance(1000);
    expect(status()).toBe(SaveStatus.ERROR);
    expect(draft()).toMatchObject({ title: "Offline words" });
    expect(useToastStore.getState().toast).not.toBeNull();

    useToastStore.setState({ toast: null });
    await advance(5000);
    expect(patch).toHaveBeenCalledTimes(2);
    expect(useToastStore.getState().toast).toBeNull();

    patch.mockImplementation(() => saved("2026-12-20T10:01:00Z"));
    await advance(5000);
    expect(patch).toHaveBeenCalledTimes(3);
    expect(patch).toHaveBeenLastCalledWith(
      "/v1/articles/9",
      { title: "Offline words" },
      { timeout: 10000 }
    );
    expect(draft()).toBeUndefined();
    expect(status()).toBe(SaveStatus.SAVED);
  });

  it("saves as soon as the browser is back online", async () => {
    patch.mockImplementationOnce(networkError);
    patch.mockImplementation(() => saved("2026-12-20T10:02:00Z"));
    const { result } = renderAutosave();

    act(() => result.current.scheduleSave({ title: "Back" }));
    await advance(1000);
    expect(status()).toBe(SaveStatus.ERROR);

    await act(async () => {
      window.dispatchEvent(new Event("online"));
      await Promise.resolve();
    });
    await advance(0);

    expect(patch).toHaveBeenCalledTimes(2);
    expect(draft()).toBeUndefined();
  });

  it("tries to save while the browser is offline instead of pausing, so the status says Not saved", async () => {
    patch.mockImplementation(networkError);
    onlineManager.setOnline(false);
    const { result } = renderAutosave();

    act(() => result.current.scheduleSave({ title: "No network" }));
    await advance(1000);
    onlineManager.setOnline(true);

    expect(patch).toHaveBeenCalledTimes(1);
    expect(status()).toBe(SaveStatus.ERROR);
    expect(draft()).toMatchObject({ title: "No network" });
  });

  it("writes the pending draft when the editor closes", () => {
    patch.mockReturnValue(new Promise(() => {}));
    const { result, unmount } = renderAutosave();

    act(() => result.current.scheduleSave({ title: "Closing now" }));
    unmount();

    expect(draft()).toMatchObject({ title: "Closing now" });
  });
});
