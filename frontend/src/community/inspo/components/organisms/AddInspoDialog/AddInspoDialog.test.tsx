import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import authFetch from "~community/common/utils/axiosInterceptor";
import AddInspoDialog from "~community/inspo/components/organisms/AddInspoDialog/AddInspoDialog";

jest.mock("~community/common/utils/axiosInterceptor", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() }
}));

const get = authFetch.get as jest.Mock;
const post = authFetch.post as jest.Mock;

const LINK = "https://example.com/slow-web";

const preview = (title: string, siteName: string, isFallback = false) => ({
  data: { results: [{ url: LINK, title, siteName, isFallback }] }
});

const renderDialog = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AddInspoDialog isOpen projectId={7} articleId={3} onClose={jest.fn()} />
    </QueryClientProvider>
  );

/** Picks "Link", types the URL and leaves the field, which reads the page. */
const enterLink = async () => {
  await userEvent.click(screen.getByLabelText("Link"));
  await userEvent.type(screen.getByLabelText("Source link"), LINK);
  await userEvent.tab();
};

const sentForm = (): FormData => post.mock.calls[0][1] as FormData;

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  post.mockResolvedValue({
    data: { results: [{ id: 11, projectId: 7, type: "LINK", title: "x" }] }
  });
});

describe("AddInspoDialog link preview", () => {
  it("fills the title from the page and sends the site name", async () => {
    get.mockResolvedValue(preview("The case for a slower web", "Example"));
    renderDialog();

    await enterLink();

    expect(await screen.findByLabelText("Title")).toHaveValue(
      "The case for a slower web"
    );
    expect(get).toHaveBeenCalledWith("/v1/inspo/link-preview", {
      params: { url: LINK }
    });

    await userEvent.click(screen.getByRole("button", { name: "Add" }));

    await waitFor(() => expect(post).toHaveBeenCalled());
    expect(sentForm().get("title")).toBe("The case for a slower web");
    expect(sentForm().get("siteName")).toBe("Example");
    expect(sentForm().get("sourceUrl")).toBe(LINK);
  });

  it("shows that the title is being fetched", async () => {
    get.mockReturnValue(new Promise(() => {}));
    renderDialog();

    await enterLink();

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Fetching the page title…"
    );
  });

  it("uses the link as the title when the page cannot be read", async () => {
    get.mockResolvedValue(preview(LINK, "example.com", true));
    renderDialog();

    await enterLink();

    expect(await screen.findByLabelText("Title")).toHaveValue(LINK);
    expect(screen.getByRole("status")).toHaveTextContent(
      "That page’s title couldn’t be read"
    );
  });

  it("keeps a title the user already typed and does not fetch", async () => {
    renderDialog();

    await userEvent.type(screen.getByLabelText("Title"), "My own title");
    await enterLink();
    await userEvent.click(screen.getByRole("button", { name: "Add" }));

    await waitFor(() => expect(post).toHaveBeenCalled());
    expect(get).not.toHaveBeenCalled();
    expect(sentForm().get("title")).toBe("My own title");
  });

  it("lets a link be added without a title; the server reads it", async () => {
    get.mockReturnValue(new Promise(() => {}));
    renderDialog();

    await enterLink();
    await userEvent.click(screen.getByRole("button", { name: "Add" }));

    await waitFor(() => expect(post).toHaveBeenCalled());
    expect(sentForm().get("title")).toBe("");
    expect(screen.queryByText("Give the piece a title.")).toBeNull();
  });

  it("still asks for a title when there is no link", async () => {
    renderDialog();

    await userEvent.type(screen.getByLabelText("Excerpt"), "A quote");
    await userEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(
      await screen.findByText("Give the piece a title.")
    ).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });
});
