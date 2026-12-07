import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import Toast from "~community/common/components/molecules/Toast/Toast";
import WorkspaceShell from "~community/workspace/components/organisms/WorkspaceShell/WorkspaceShell";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

jest.mock("~community/user/api/UserApi", () => ({
  useGetCurrentUser: () => ({
    data: { id: 1, name: "Umesha Liyanage", email: "me@vault.local" }
  })
}));

const initialState = useWorkspaceStore.getState();

const renderShell = () =>
  render(
    <>
      <WorkspaceShell />
      <Toast />
    </>
  );

describe("WorkspaceShell", () => {
  beforeEach(() => {
    useWorkspaceStore.setState(initialState, true);
  });

  it("renders nav, editor and side panel with Readability selected first", () => {
    renderShell();

    expect(
      screen.getByRole("navigation", { name: "Projects" })
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Editor" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Readability" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByText("UL")).toBeInTheDocument();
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
