import { useRouter } from "next/router";

import RedirectIfSignedIn from "~community/auth/components/organisms/RedirectIfSignedIn/RedirectIfSignedIn";
import SignInForm from "~community/auth/components/organisms/SignInForm/SignInForm";
import AuthPage from "~community/auth/components/templates/AuthPage/AuthPage";
import {
  ACCOUNT_DELETED_PARAM,
  ROUTES
} from "~community/common/constants/routes";
import useTranslator from "~community/common/hooks/useTranslator";

const SignInPage = () => {
  const translateText = useTranslator("authModule", "signIn");
  const router = useRouter();
  const isAccountDeleted = router.query[ACCOUNT_DELETED_PARAM] === "1";

  return (
    <RedirectIfSignedIn>
      <AuthPage
        title={translateText(["title"])}
        footerText={translateText(["noAccount"])}
        footerLinkLabel={translateText(["signUpLink"])}
        footerHref={ROUTES.SIGN_UP}
      >
        {isAccountDeleted && (
          <p role="status" className="m-0 text-label text-text-soft">
            {translateText(["accountDeleted"])}
          </p>
        )}
        <SignInForm />
      </AuthPage>
    </RedirectIfSignedIn>
  );
};

export default SignInPage;
