import RedirectIfSignedIn from "~community/auth/components/organisms/RedirectIfSignedIn/RedirectIfSignedIn";
import SignInForm from "~community/auth/components/organisms/SignInForm/SignInForm";
import AuthPage from "~community/auth/components/templates/AuthPage/AuthPage";
import { ROUTES } from "~community/common/constants/routes";
import useTranslator from "~community/common/hooks/useTranslator";

const SignInPage = () => {
  const translateText = useTranslator("authModule", "signIn");

  return (
    <RedirectIfSignedIn>
      <AuthPage
        title={translateText(["title"])}
        footerText={translateText(["noAccount"])}
        footerLinkLabel={translateText(["signUpLink"])}
        footerHref={ROUTES.SIGN_UP}
      >
        <SignInForm />
      </AuthPage>
    </RedirectIfSignedIn>
  );
};

export default SignInPage;
