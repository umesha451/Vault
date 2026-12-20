import { ReactElement } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Router from "next/router";

import SignInForm from "~community/auth/components/organisms/SignInForm/SignInForm";
import SignUpForm from "~community/auth/components/organisms/SignUpForm/SignUpForm";
import authFetch from "~community/common/utils/axiosInterceptor";

jest.mock("next/router", () => ({
  __esModule: true,
  default: { replace: jest.fn(), pathname: "/sign-in", query: {} }
}));

jest.mock("~community/common/utils/axiosInterceptor", () => ({
  __esModule: true,
  default: { post: jest.fn() }
}));

const post = authFetch.post as jest.Mock;

const apiError = (status: number, messageKey: string) =>
  Promise.reject({
    response: { status, data: { results: [{ messageKey, message: "" }] } }
  });

const renderWithClient = (ui: ReactElement) =>
  render(
    <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>
  );

beforeEach(() => {
  post.mockReset();
  (Router.replace as jest.Mock).mockReset();
  (Router as unknown as { query: object }).query = {};
});

describe("SignInForm", () => {
  it("validates email and password before calling the API", async () => {
    renderWithClient(<SignInForm />);

    await userEvent.type(screen.getByLabelText("Email"), "not-an-email");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByText("Enter a valid email, like name@example.com.")
    ).toBeInTheDocument();
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-invalid",
      "true"
    );
    expect(post).not.toHaveBeenCalled();
  });

  it("signs in with a trimmed email and goes to the workspace", async () => {
    post.mockResolvedValue({
      data: { results: [{ id: 1, name: "Umesha", email: "me@vault.local" }] }
    });
    renderWithClient(<SignInForm />);

    await userEvent.type(screen.getByLabelText("Email"), "  me@vault.local ");
    await userEvent.type(screen.getByLabelText("Password"), "correct horse");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => expect(Router.replace).toHaveBeenCalledWith("/"));
    expect(post).toHaveBeenCalledWith("/v1/auth/sign-in", {
      email: "me@vault.local",
      password: "correct horse"
    });
  });

  it("returns to the page that asked for sign-in, never to another site", async () => {
    post.mockResolvedValue({
      data: { results: [{ id: 1, name: "Umesha", email: "me@vault.local" }] }
    });
    (Router as unknown as { query: object }).query = {
      next: "/clip?url=https%3A%2F%2Fexample.com"
    };
    const { unmount } = renderWithClient(<SignInForm />);
    await userEvent.type(screen.getByLabelText("Email"), "me@vault.local");
    await userEvent.type(screen.getByLabelText("Password"), "correct horse");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() =>
      expect(Router.replace).toHaveBeenCalledWith(
        "/clip?url=https%3A%2F%2Fexample.com"
      )
    );
    unmount();

    for (const next of ["//evil.example", "https://evil.example", "/\\evil"]) {
      (Router.replace as jest.Mock).mockReset();
      (Router as unknown as { query: object }).query = { next };
      const view = renderWithClient(<SignInForm />);
      await userEvent.type(screen.getByLabelText("Email"), "me@vault.local");
      await userEvent.type(screen.getByLabelText("Password"), "correct horse");
      await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
      await waitFor(() => expect(Router.replace).toHaveBeenCalledWith("/"));
      view.unmount();
    }
  });

  it("shows one generic message for wrong credentials", async () => {
    post.mockImplementation(() =>
      apiError(401, "AUTH_ERROR_INVALID_CREDENTIALS")
    );
    renderWithClient(<SignInForm />);

    await userEvent.type(screen.getByLabelText("Email"), "me@vault.local");
    await userEvent.type(screen.getByLabelText("Password"), "wrong password");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The email or password is incorrect."
    );
    expect(Router.replace).not.toHaveBeenCalled();
  });
});

describe("SignUpForm", () => {
  it("requires a password of at least 8 characters", async () => {
    renderWithClient(<SignUpForm />);

    expect(screen.getByText("At least 8 characters.")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Name"), "Nia");
    await userEvent.type(screen.getByLabelText("Email"), "nia@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "short");
    await userEvent.click(
      screen.getByRole("button", { name: "Create account" })
    );

    expect(
      await screen.findByText("Use at least 8 characters.")
    ).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("explains when the email is not on the beta list", async () => {
    post.mockImplementation(() =>
      apiError(400, "AUTH_ERROR_EMAIL_NOT_INVITED")
    );
    renderWithClient(<SignUpForm />);

    await userEvent.type(screen.getByLabelText("Name"), "Eve");
    await userEvent.type(screen.getByLabelText("Email"), "eve@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "long enough");
    await userEvent.click(
      screen.getByRole("button", { name: "Create account" })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This email isn't on the beta list yet. Ask the owner for an invite."
    );
  });

  it("creates the account and goes to the workspace", async () => {
    post.mockResolvedValue({
      data: { results: [{ id: 2, name: "Nia", email: "nia@example.com" }] }
    });
    renderWithClient(<SignUpForm />);

    await userEvent.type(screen.getByLabelText("Name"), " Nia ");
    await userEvent.type(screen.getByLabelText("Email"), "nia@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "long enough");
    await userEvent.click(
      screen.getByRole("button", { name: "Create account" })
    );

    await waitFor(() => expect(Router.replace).toHaveBeenCalledWith("/"));
    expect(post).toHaveBeenCalledWith("/v1/auth/sign-up", {
      name: "Nia",
      email: "nia@example.com",
      password: "long enough"
    });
  });
});
