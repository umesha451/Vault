import RedirectIfSignedIn from "~community/auth/components/organisms/RedirectIfSignedIn/RedirectIfSignedIn";
import SignUpForm from "~community/auth/components/organisms/SignUpForm/SignUpForm";
import AuthPage from "~community/auth/components/templates/AuthPage/AuthPage";
import { ROUTES } from "~community/common/constants/routes";
import useTranslator from "~community/common/hooks/useTranslator";

const SignUpPage = () => {
  const translateText = useTranslator("authModule", "signUp");

  return (
    <RedirectIfSignedIn>
      <AuthPage
        title={translateText(["title"])}
        footerText={translateText(["haveAccount"])}
        footerLinkLabel={translateText(["signInLink"])}
        footerHref={ROUTES.SIGN_IN}
      >
        <SignUpForm />
      </AuthPage>
    </RedirectIfSignedIn>
  );
};

export default SignUpPage;
