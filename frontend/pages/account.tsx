import RequireSignIn from "~community/auth/components/organisms/RequireSignIn/RequireSignIn";
import AccountSettings from "~community/workspace/components/organisms/AccountSettings/AccountSettings";

const AccountPage = () => (
  <RequireSignIn>
    <AccountSettings />
  </RequireSignIn>
);

export default AccountPage;
