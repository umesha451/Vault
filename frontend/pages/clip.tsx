import RequireSignIn from "~community/auth/components/organisms/RequireSignIn/RequireSignIn";
import WebClipper from "~community/workspace/components/organisms/WebClipper/WebClipper";

const ClipPage = () => (
  <RequireSignIn>
    <WebClipper />
  </RequireSignIn>
);

export default ClipPage;
