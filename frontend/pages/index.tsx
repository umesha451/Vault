import RequireSignIn from "~community/auth/components/organisms/RequireSignIn/RequireSignIn";
import WorkspaceShell from "~community/workspace/components/organisms/WorkspaceShell/WorkspaceShell";

const HomePage = () => (
  <RequireSignIn>
    <WorkspaceShell />
  </RequireSignIn>
);

export default HomePage;
