import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { useCommentStore } from "~community/comment/store/commentStore";
import Toast from "~community/common/components/molecules/Toast/Toast";
import { useToastStore } from "~community/common/store/toastStore";
import WorkspaceShell from "~community/workspace/components/organisms/WorkspaceShell/WorkspaceShell";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

interface FakeArticle {
  id: number;
  projectId: number;
  title: string;
  contentJson: object | null;
  updatedAt: string;
}

interface FakeProject {
  id: number;
  name: string;
}

/** In-memory stand-in for the backend behind authFetch. */
const fakeDb = {
  /** Simulates the backend being down for the project tree. */
  isProjectsDown: false,
  nextId: 1,
  projects: [] as FakeProject[],
  articles: [] as FakeArticle[],
  patches: [] as Array<{ id: number; payload: object }>,
  pieces: [] as Array<{
    id: number;
    projectId: number;
    type: string;
    title: string;
    sourceUrl: string | null;
    excerpt: string | null;
  }>,
  links: [] as Array<{ articleId: number; pieceId: number }>,
  comments: [] as Array<{
    id: number;
    articleId: number | null;
    pieceId: number | null;
    quote: string | null;
    body: string;
    isResolved: boolean;
    replies: Array<{ id: number; body: string }>;
  }>
};

const CREATED_AT = "2026-12-08T10:00:00Z";

const toThread = (comment: (typeof fakeDb.comments)[number]) => ({
  ...comment,
  target: comment.articleId ? "ARTICLE" : "PIECE",
  authorId: 1,
  createdAt: CREATED_AT,
  replies: comment.replies.map((reply) => ({
    ...reply,
    authorId: 1,
    createdAt: CREATED_AT
  }))
});

const ok = (result: object) => Promise.resolve({ data: { results: [result] } });

jest.mock("~community/common/utils/axiosInterceptor", () => ({
  __esModule: true,
  default: {
    get: jest.fn((url: string, config?: { params: { articleId: number } }) => {
      if (url === "/v1/comments") {
        return ok({
          comments: fakeDb.comments
            .filter((comment) => !comment.isResolved)
            .map((comment) => ({
              ...toThread(comment),
              targetTitle: "Slow web",
              replyCount: comment.replies.length
            }))
        });
      }
      if (url.startsWith("/v1/comments/")) {
        const comment = fakeDb.comments.find(
          (item) => item.id === Number(url.split("/").pop())
        );
        return comment
          ? ok(toThread(comment))
          : Promise.reject(new Error("not found"));
      }
      if (url === "/v1/inspo/graph" && config) {
        return ok({
          nodes: fakeDb.pieces.map((piece) => ({
            id: piece.id,
            type: piece.type,
            title: piece.title,
            isLinked: fakeDb.links.some(
              (link) =>
                link.pieceId === piece.id &&
                link.articleId === config.params.articleId
            )
          }))
        });
      }
      if (url.startsWith("/v1/inspo/pieces/")) {
        const id = Number(url.split("/").pop());
        const piece = fakeDb.pieces.find((item) => item.id === id);
        return piece
          ? ok({
              ...piece,
              isImageAvailable: false,
              createdAt: "2026-12-08T10:00:00Z"
            })
          : Promise.reject(new Error("not found"));
      }
      if (url === "/v1/users/me") {
        return ok({ id: 1, name: "Umesha Liyanage", email: "me@vault.local" });
      }
      if (url === "/v1/projects" && fakeDb.isProjectsDown) {
        return Promise.reject(new Error("Network Error"));
      }
      if (url === "/v1/projects") {
        return ok({
          projects: fakeDb.projects.map((project) => ({
            ...project,
            articles: fakeDb.articles
              .filter((article) => article.projectId === project.id)
              .map(({ id, title }) => ({ id, title }))
          }))
        });
      }
      const id = Number(url.split("/").pop());
      const article = fakeDb.articles.find((item) => item.id === id);
      return article ? ok(article) : Promise.reject(new Error("not found"));
    }),
    post: jest.fn(
      (url: string, body: { name?: string; projectId?: number } & FormData) => {
        const now = new Date().toISOString();
        if (url === "/v1/inspo/pieces") {
          const piece = {
            id: fakeDb.nextId++,
            projectId: Number(body.get("projectId")),
            type: String(body.get("type")),
            title: String(body.get("title")),
            sourceUrl: String(body.get("sourceUrl")) || null,
            excerpt: String(body.get("excerpt")) || null
          };
          fakeDb.pieces.push(piece);
          return ok(piece);
        }
        if (url.startsWith("/v1/comments/") && url.endsWith("/replies")) {
          const comment = fakeDb.comments.find(
            (item) => item.id === Number(url.split("/")[3])
          );
          const reply = {
            id: fakeDb.nextId++,
            body: (body as unknown as { body: string }).body
          };
          comment?.replies.push(reply);
          return ok({
            ...reply,
            commentId: comment?.id,
            createdAt: CREATED_AT
          });
        }
        if (url === "/v1/inspo/links") {
          const link = body as unknown as {
            articleId: number;
            pieceId: number;
          };
          fakeDb.links.push(link);
          return ok(link);
        }
        if (url === "/v1/projects") {
          const project = { id: fakeDb.nextId++, name: body.name as string };
          fakeDb.projects.push(project);
          return ok({ ...project, createdAt: now });
        }
        const article = {
          id: fakeDb.nextId++,
          projectId: body.projectId as number,
          title: "",
          contentJson: null,
          updatedAt: now
        };
        fakeDb.articles.push(article);
        return ok(article);
      }
    ),
    patch: jest.fn(
      (url: string, payload: { title?: string; name?: string }) => {
        if (url.startsWith("/v1/comments/")) {
          const comment = fakeDb.comments.find(
            (item) => item.id === Number(url.split("/")[3])
          );
          if (!comment) return Promise.reject(new Error("not found"));
          comment.isResolved = url.endsWith("/resolve");
          return ok({ id: comment.id, isResolved: comment.isResolved });
        }
        const id = Number(url.split("/").pop());
        if (url.startsWith("/v1/projects/")) {
          const project = fakeDb.projects.find((item) => item.id === id);
          if (!project) return Promise.reject(new Error("not found"));
          project.name = payload.name as string;
          return ok({ id, name: project.name });
        }
        const article = fakeDb.articles.find((item) => item.id === id);
        if (!article) return Promise.reject(new Error("not found"));
        Object.assign(article, payload, {
          updatedAt: new Date().toISOString()
        });
        fakeDb.patches.push({ id, payload });
        return ok({ id, title: article.title, updatedAt: article.updatedAt });
      }
    ),
    delete: jest.fn((url: string) => {
      const id = Number(url.split("/").pop());
      if (url.startsWith("/v1/projects/")) {
        fakeDb.projects = fakeDb.projects.filter((item) => item.id !== id);
        fakeDb.articles = fakeDb.articles.filter(
          (item) => item.projectId !== id
        );
        return ok({ message: "Project deleted." });
      }
      fakeDb.articles = fakeDb.articles.filter((item) => item.id !== id);
      return ok({ message: "Article deleted." });
    })
  }
}));

const initialWorkspaceState = useWorkspaceStore.getState();

const renderShell = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <WorkspaceShell />
      <Toast />
    </QueryClientProvider>
  );
};

const seedProject = (name: string, titles: string[] = []): FakeProject => {
  const project = { id: fakeDb.nextId++, name };
  fakeDb.projects.push(project);
  titles.forEach((title) =>
    fakeDb.articles.push({
      id: fakeDb.nextId++,
      projectId: project.id,
      title,
      contentJson: null,
      updatedAt: new Date().toISOString()
    })
  );
  return project;
};

describe("WorkspaceShell", () => {
  beforeEach(() => {
    fakeDb.nextId = 1;
    fakeDb.isProjectsDown = false;
    fakeDb.projects = [];
    fakeDb.articles = [];
    fakeDb.patches = [];
    fakeDb.pieces = [];
    fakeDb.links = [];
    fakeDb.comments = [];
    useCommentStore.setState({ openThreadId: null });
    localStorage.clear();
    useWorkspaceStore.setState(initialWorkspaceState, true);
    useToastStore.setState({ toast: null });
  });

  it("renders nav, editor and side panel with Readability selected first", async () => {
    renderShell();

    expect(
      screen.getByRole("navigation", { name: "Projects" })
    ).toBeInTheDocument();
    expect(screen.getByRole("main", { name: "Editor" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Readability" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(await screen.findByText("UL")).toBeInTheDocument();
  });

  it("with no projects, New article opens the New project form", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(
      await screen.findByRole("button", { name: "New project" })
    );
    expect(screen.getByRole("textbox", { name: "Project name" })).toHaveFocus();
  });

  it("creates a project, then a new article opens as a tab with the title focused", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(
      await screen.findByRole("button", { name: "New project" })
    );
    await user.type(
      screen.getByRole("textbox", { name: "Project name" }),
      "Essays{Enter}"
    );
    expect(
      await screen.findByRole("button", { name: /^Essays/ })
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: /New article/ })[0]);
    const titleField = await screen.findByRole("textbox", {
      name: "Article title"
    });
    expect(titleField).toHaveFocus();
    expect(
      screen.getByRole("tab", { name: "Untitled article" })
    ).toHaveAttribute("aria-selected", "true");
  });

  it("validates the project name", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(
      await screen.findByRole("button", { name: "New project" })
    );
    await user.click(screen.getByRole("button", { name: "Create" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Enter a project name."
    );
  });

  it("opens articles from the tree, closes with Undo and reopens in place", async () => {
    const user = userEvent.setup();
    seedProject("Essays", ["Alpha", "Beta", "Gamma"]);
    renderShell();

    await user.click(await screen.findByRole("button", { name: /^Essays/ }));
    for (const title of ["Alpha", "Beta", "Gamma"]) {
      await user.click(screen.getByRole("button", { name: title }));
    }
    await waitFor(() =>
      expect(
        screen.getAllByRole("tab", { name: /Alpha|Beta|Gamma/ })
      ).toHaveLength(3)
    );

    // The tab bar follows the ARIA tabs pattern: Delete closes the focused tab.
    await user.click(screen.getByRole("tab", { name: "Beta" }));
    await user.keyboard("{Delete}");
    expect(screen.queryByRole("tab", { name: "Beta" })).not.toBeInTheDocument();
    expect(screen.getByText("Closed “Beta”")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Undo" }));
    const tabNames = screen
      .getAllByRole("tab", { name: /Alpha|Beta|Gamma/ })
      .map((tab) => tab.textContent);
    expect(tabNames).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  it("autosaves the title after a pause and shows the save status", async () => {
    const user = userEvent.setup();
    const project = seedProject("Essays", [""]);
    useWorkspaceStore.getState().openTab({
      kind: "ARTICLE" as never,
      id: fakeDb.articles[0].id,
      projectId: project.id
    });
    renderShell();

    const titleField = await screen.findByRole("textbox", {
      name: "Article title"
    });
    await user.type(titleField, "Slow web");
    expect(screen.getByText("Saving…")).toBeInTheDocument();

    await waitFor(() => expect(fakeDb.patches).toHaveLength(1), {
      timeout: 3000
    });
    expect(fakeDb.patches[0].payload).toEqual({ title: "Slow web" });
    expect(await screen.findByText("Saved · just now")).toBeInTheDocument();
    expect(
      await screen.findByRole("tab", { name: "Slow web" })
    ).toBeInTheDocument();
  });

  it("hides the side panel with an Undo toast, and Undo restores it", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(
      screen.getByRole("button", { name: "Hide side panel (Ctrl+Alt+B)" })
    );
    expect(
      screen.queryByRole("complementary", {
        name: "Inspo, comments and readability"
      })
    ).not.toBeInTheDocument();
    expect(screen.getByText("Side panel hidden")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(
      screen.getByRole("complementary", {
        name: "Inspo, comments and readability"
      })
    ).toBeInTheDocument();
  });

  it("toggles the side panel with Ctrl+Alt+B", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.keyboard("{Control>}{Alt>}b{/Alt}{/Control}");
    expect(
      screen.queryByRole("tab", { name: "Readability" })
    ).not.toBeInTheDocument();
  });

  it("reopens the last closed tab with Ctrl+Shift+T", async () => {
    const user = userEvent.setup();
    seedProject("Essays", ["Alpha"]);
    renderShell();

    await user.click(await screen.findByRole("button", { name: /^Essays/ }));
    await user.click(screen.getByRole("button", { name: "Alpha" }));
    await user.click(await screen.findByRole("tab", { name: "Alpha" }));
    await user.keyboard("{Delete}");
    expect(
      screen.queryByRole("tab", { name: "Alpha" })
    ).not.toBeInTheDocument();

    await act(async () => {
      await user.keyboard("{Control>}{Shift>}T{/Shift}{/Control}");
    });
    expect(
      await screen.findByRole("tab", { name: "Alpha" })
    ).toBeInTheDocument();
  });

  it("focus mode hides both sidebars and the same button restores them", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Focus mode" }));
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("tab", { name: "Readability" })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Exit focus mode" }));
    expect(
      screen.getByRole("navigation", { name: "Projects" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Readability" })
    ).toBeInTheDocument();
  });

  it("moves between side panel tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("tab", { name: "Readability" }));
    await user.keyboard("{ArrowRight}");
    const inspoTab = screen.getByRole("tab", { name: "Inspo" });
    expect(inspoTab).toHaveAttribute("aria-selected", "true");
    expect(inspoTab).toHaveFocus();

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Comments" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  it("reopens the last closed tab with Alt+Shift+T and closes with Alt+W", async () => {
    const user = userEvent.setup();
    seedProject("Essays", ["Alpha"]);
    renderShell();

    await user.click(await screen.findByRole("button", { name: /^Essays/ }));
    await user.click(screen.getByRole("button", { name: "Alpha" }));
    expect(
      await screen.findByRole("tab", { name: "Alpha" })
    ).toBeInTheDocument();

    await user.keyboard("{Alt>}w{/Alt}");
    expect(
      screen.queryByRole("tab", { name: "Alpha" })
    ).not.toBeInTheDocument();

    await user.keyboard("{Alt>}{Shift>}T{/Shift}{/Alt}");
    expect(
      await screen.findByRole("tab", { name: "Alpha" })
    ).toBeInTheDocument();
  });

  it("renames a project from its ⋯ menu", async () => {
    const user = userEvent.setup();
    seedProject("Essays");
    renderShell();

    await user.click(
      await screen.findByRole("button", { name: "More actions for Essays" })
    );
    await user.click(screen.getByRole("menuitem", { name: "Rename" }));
    const field = screen.getByRole("textbox", { name: "Project name" });
    await user.clear(field);
    await user.type(field, "Long reads{Enter}");

    expect(
      await screen.findByRole("button", { name: /^Long reads/ })
    ).toBeInTheDocument();
    expect(fakeDb.projects[0].name).toBe("Long reads");
  });

  it("closes the ⋯ menu with Escape and returns focus to its button", async () => {
    const user = userEvent.setup();
    seedProject("Essays");
    renderShell();

    const trigger = await screen.findByRole("button", {
      name: "More actions for Essays"
    });
    await user.click(trigger);
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(
      screen.getByRole("menuitem", { name: "Export as Markdown" })
    ).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("deletes an open article after confirming, and closes its tab", async () => {
    const user = userEvent.setup();
    seedProject("Essays", ["Alpha", "Beta"]);
    renderShell();

    await user.click(await screen.findByRole("button", { name: /^Essays/ }));
    await user.click(screen.getByRole("button", { name: "Alpha" }));
    expect(
      await screen.findByRole("tab", { name: "Alpha" })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "More actions for Alpha" })
    );
    await user.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(screen.getByText("Delete “Alpha”?")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByText("Article deleted")).toBeInTheDocument();
    expect(
      screen.queryByRole("tab", { name: "Alpha" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Alpha" })
    ).not.toBeInTheDocument();
    expect(fakeDb.articles.map((item) => item.title)).toEqual(["Beta"]);
  });

  it("cancelling the delete dialog keeps the project", async () => {
    const user = userEvent.setup();
    seedProject("Essays", ["Alpha"]);
    renderShell();

    await user.click(
      await screen.findByRole("button", { name: "More actions for Essays" })
    );
    await user.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(
      screen.getByText(
        "Its 1 article, Inspo pieces and comments will be deleted for good. This can’t be undone."
      )
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByText("Delete “Essays”?")).not.toBeInTheDocument();
    expect(fakeDb.projects).toHaveLength(1);
  });

  it("shows the readability report, grade and highlights for the open article", async () => {
    const user = userEvent.setup();
    const project = seedProject("Essays", ["Slow web"]);
    fakeDb.articles[0].contentJson = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "A slower web would utilize fewer scripts. It is really a question of respect."
            }
          ]
        }
      ]
    };
    useWorkspaceStore.getState().openTab({
      kind: "ARTICLE" as never,
      id: fakeDb.articles[0].id,
      projectId: project.id
    });
    renderShell();

    const readabilityTab = await screen.findByRole("tab", {
      name: /^Readability, grade \d+$/
    });
    expect(readabilityTab).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByText(/^Grade \d+$/, { selector: "span.text-title" })
    ).toBeInTheDocument();
    expect(screen.getByText("“utilize” → “use”")).toBeInTheDocument();
    expect(
      screen.getByText("“really” adds nothing. Cut it.")
    ).toBeInTheDocument();
    expect(screen.getAllByText("0 of 2")).toHaveLength(2);
    expect(
      screen.getByText("really", { selector: ".hl-blue" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("utilize", { selector: ".hl-purple" })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Hide highlight colours" })
    );
    expect(
      screen.getByRole("button", { name: "Show highlight colours" })
    ).toHaveAttribute("aria-pressed", "false");
    expect(
      screen.getByText("really", { selector: ".highlights-off .hl-blue" })
    ).toBeInTheDocument();
    // The report's colour squares follow the same toggle; the labels stay.
    expect(screen.getByText("Simpler word").previousElementSibling).toHaveClass(
      "bg-issue-off"
    );
    expect(
      screen.getByText("Adverbs and weakeners").previousElementSibling
    ).toHaveClass("bg-issue-off");

    await user.click(
      screen.getByRole("button", { name: "Show highlight colours" })
    );
    expect(screen.getByText("Simpler word").previousElementSibling).toHaveClass(
      "bg-issue-purple"
    );
    expect(
      screen.getByText("Adverbs and weakeners").previousElementSibling
    ).toHaveClass("bg-issue-blue");
  });

  it("adds an excerpt to Inspo, opens it from the graph and inserts it into the article", async () => {
    const user = userEvent.setup();
    const project = seedProject("Essays", ["Slow web"]);
    const articleId = fakeDb.articles[0].id;
    useWorkspaceStore.getState().openTab({
      kind: "ARTICLE" as never,
      id: articleId,
      projectId: project.id
    });
    renderShell();
    await screen.findByRole("textbox", { name: "Article title" });

    await user.click(await screen.findByRole("tab", { name: /^Inspo/ }));
    expect(
      await screen.findByText(
        "Nothing here yet. Add an excerpt, image, video or link."
      )
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add to Inspo" }));
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(
      await screen.findByText("Give the piece a title.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Paste the excerpt you want to keep.")
    ).toBeInTheDocument();

    await user.type(screen.getByRole("textbox", { name: "Title" }), "Sloan");
    await user.type(
      screen.getByRole("textbox", { name: "Excerpt" }),
      "The room where nothing is for sale."
    );
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(await screen.findByText("Added to Inspo")).toBeInTheDocument();
    expect(fakeDb.links).toEqual([{ articleId, pieceId: fakeDb.pieces[0].id }]);
    expect(
      await screen.findByRole("tab", { name: "Inspo, 1 piece" })
    ).toBeInTheDocument();

    await user.click(
      await screen.findByRole("button", {
        name: "Article: Sloan, used in this article"
      })
    );
    expect(
      await screen.findByRole("heading", { name: "Sloan" })
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Sloan" })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    await user.click(
      screen.getByRole("button", { name: "Insert into article" })
    );
    expect(
      await screen.findByText("The room where nothing is for sale.", {
        selector: "blockquote p"
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Slow web" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  it("validates a YouTube link in Add to Inspo", async () => {
    const user = userEvent.setup();
    const project = seedProject("Essays", ["Slow web"]);
    useWorkspaceStore.getState().openTab({
      kind: "ARTICLE" as never,
      id: fakeDb.articles[0].id,
      projectId: project.id
    });
    useWorkspaceStore.getState().setSidePanelView("INSPO" as never);
    renderShell();

    await user.click(
      await screen.findByRole("button", { name: "Add to Inspo" })
    );
    await user.click(screen.getByRole("radio", { name: "YouTube" }));
    await user.type(screen.getByRole("textbox", { name: "Title" }), "Talk");
    await user.type(
      screen.getByRole("textbox", { name: "YouTube link" }),
      "https://vimeo.com/1"
    );
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(
      await screen.findByText("Enter a YouTube video link.")
    ).toBeInTheDocument();
    expect(fakeDb.pieces).toHaveLength(0);
  });

  it("opens a comment thread from its bubble, replies, resolves and undoes", async () => {
    const user = userEvent.setup();
    const project = seedProject("Essays", ["Slow web"]);
    const article = fakeDb.articles[0];
    article.contentJson = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "A slower web. " },
            {
              type: "text",
              text: "The room where nothing is for sale.",
              marks: [{ type: "comment", attrs: { commentId: 500 } }]
            }
          ]
        }
      ]
    };
    fakeDb.comments.push({
      id: 500,
      articleId: article.id,
      pieceId: null,
      quote: "The room where nothing is for sale.",
      body: "Check the exact quote",
      isResolved: false,
      replies: [{ id: 501, body: "Found it" }]
    });
    useWorkspaceStore.getState().openTab({
      kind: "ARTICLE" as never,
      id: article.id,
      projectId: project.id
    });
    renderShell();

    const bubble = await screen.findByRole("button", {
      name: "Open comment, 2 messages"
    });
    expect(
      screen.getByText("The room where nothing is for sale.", {
        selector: ".cm-open"
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Comments, 1 open" })
    ).toBeInTheDocument();

    await user.click(bubble);
    const thread = await screen.findByRole("dialog", {
      name: "Comment thread"
    });
    expect(thread).toHaveTextContent("Check the exact quote");
    expect(thread).toHaveTextContent("Found it");

    await user.type(
      screen.getByRole("textbox", { name: "Reply" }),
      "Add the year{Enter}"
    );
    expect(await screen.findByText("Add the year")).toBeInTheDocument();
    expect(
      await screen.findByRole("button", { name: "Open comment, 3 messages" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Resolve" }));
    await waitFor(() => expect(fakeDb.comments[0].isResolved).toBe(true));
    expect(await screen.findByText("Comment resolved")).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: /^Open comment/ })
      ).not.toBeInTheDocument()
    );
    expect(
      screen.queryByRole("dialog", { name: "Comment thread" })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(
      await screen.findByRole("button", { name: "Open comment, 3 messages" })
    ).toBeInTheDocument();
  });

  it("lists comments and shows one in its article from the Comments view", async () => {
    const user = userEvent.setup();
    const project = seedProject("Essays", ["Slow web", "Other"]);
    const [article, other] = fakeDb.articles;
    article.contentJson = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Commented passage.",
              marks: [{ type: "comment", attrs: { commentId: 600 } }]
            }
          ]
        }
      ]
    };
    fakeDb.comments.push({
      id: 600,
      articleId: article.id,
      pieceId: null,
      quote: "Commented passage.",
      body: "Tighten this",
      isResolved: false,
      replies: []
    });
    useWorkspaceStore.getState().openTab({
      kind: "ARTICLE" as never,
      id: other.id,
      projectId: project.id
    });
    useWorkspaceStore.getState().setSidePanelView("COMMENTS" as never);
    renderShell();

    await user.click(
      await screen.findByRole("button", { name: /Tighten this/ })
    );
    expect(
      await screen.findByRole("dialog", { name: "Comment thread" })
    ).toHaveTextContent("Tighten this");
    expect(screen.getByRole("tab", { name: "Slow web" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  it("moves between editor tabs with the arrow keys, Home and End", async () => {
    const user = userEvent.setup();
    seedProject("Essays", ["Alpha", "Beta", "Gamma"]);
    renderShell();

    await user.click(await screen.findByRole("button", { name: /^Essays/ }));
    for (const title of ["Alpha", "Beta", "Gamma"]) {
      await user.click(screen.getByRole("button", { name: title }));
    }
    const alpha = await screen.findByRole("tab", { name: "Alpha" });
    await user.click(alpha);

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Beta" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Gamma" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Alpha" })).toHaveFocus();
    await user.keyboard("{Home}{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Gamma" })).toHaveFocus();
  });

  it("shows an error with Try again when projects cannot be loaded", async () => {
    const user = userEvent.setup();
    fakeDb.isProjectsDown = true;
    seedProject("Essays");
    renderShell();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Projects could not be loaded."
    );

    fakeDb.isProjectsDown = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(
      await screen.findByRole("button", { name: /^Essays/ })
    ).toBeInTheDocument();
  });
});
