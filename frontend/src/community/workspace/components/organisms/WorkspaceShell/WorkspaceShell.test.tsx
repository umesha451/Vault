import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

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
  nextId: 1,
  projects: [] as FakeProject[],
  articles: [] as FakeArticle[],
  patches: [] as Array<{ id: number; payload: object }>
};

const ok = (result: object) => Promise.resolve({ data: { results: [result] } });

jest.mock("~community/common/utils/axiosInterceptor", () => ({
  __esModule: true,
  default: {
    get: jest.fn((url: string) => {
      if (url === "/v1/users/me") {
        return ok({ id: 1, name: "Umesha Liyanage", email: "me@vault.local" });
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
      (url: string, body: { name?: string; projectId?: number }) => {
        const now = new Date().toISOString();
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
    patch: jest.fn((url: string, payload: { title?: string }) => {
      const id = Number(url.split("/").pop());
      const article = fakeDb.articles.find((item) => item.id === id);
      if (!article) return Promise.reject(new Error("not found"));
      Object.assign(article, payload, { updatedAt: new Date().toISOString() });
      fakeDb.patches.push({ id, payload });
      return ok({ id, title: article.title, updatedAt: article.updatedAt });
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
    fakeDb.projects = [];
    fakeDb.articles = [];
    fakeDb.patches = [];
    localStorage.clear();
    useWorkspaceStore.setState(initialWorkspaceState, true);
    useToastStore.setState({ toast: null });
  });

  it("renders nav, editor and side panel with Readability selected first", async () => {
    renderShell();

    expect(
      screen.getByRole("navigation", { name: "Projects" })
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Editor" })).toBeInTheDocument();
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
      await screen.findByRole("button", { name: /Essays/ })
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

    await user.click(await screen.findByRole("button", { name: /Essays/ }));
    for (const title of ["Alpha", "Beta", "Gamma"]) {
      await user.click(screen.getByRole("button", { name: title }));
    }
    await waitFor(() =>
      expect(
        screen.getAllByRole("tab", { name: /Alpha|Beta|Gamma/ })
      ).toHaveLength(3)
    );

    await user.click(screen.getByRole("button", { name: "Close tab: Beta" }));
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

    await user.click(await screen.findByRole("button", { name: /Essays/ }));
    await user.click(screen.getByRole("button", { name: "Alpha" }));
    await user.click(
      await screen.findByRole("button", { name: "Close tab: Alpha" })
    );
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
});
