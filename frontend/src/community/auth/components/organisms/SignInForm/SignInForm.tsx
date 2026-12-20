import { FC, useState } from "react";

import { AxiosError } from "axios";
import { useFormik } from "formik";
import Router from "next/router";

import { useSignIn } from "~community/auth/api/AuthApi";
import AuthTextField from "~community/auth/components/molecules/AuthTextField/AuthTextField";
import { SignInFormData } from "~community/auth/types/AuthTypes";
import {
  getAuthErrorKey,
  getReturnPath,
  signInValidation
} from "~community/auth/utils/validations";
import { RETURN_PATH_PARAM } from "~community/common/constants/routes";
import useTranslator from "~community/common/hooks/useTranslator";
import { getMessageKey } from "~community/common/utils/apiErrors";

/** Email + password. A wrong email or password shows one generic message. */
const SignInForm: FC = () => {
  const translateText = useTranslator("authModule", "form");
  const [serverErrorKey, setServerErrorKey] = useState<string | null>(null);

  const signIn = useSignIn(
    () => Router.replace(getReturnPath(Router.query[RETURN_PATH_PARAM])),
    (error: AxiosError) =>
      setServerErrorKey(getAuthErrorKey(getMessageKey(error)))
  );

  const formik = useFormik<SignInFormData>({
    initialValues: { email: "", password: "" },
    validationSchema: signInValidation(translateText),
    validateOnBlur: false,
    onSubmit: (values) => {
      if (signIn.isPending) return;
      setServerErrorKey(null);
      signIn.mutate({ email: values.email.trim(), password: values.password });
    }
  });

  const fieldError = (field: keyof SignInFormData): string | false =>
    formik.submitCount > 0 && Boolean(formik.errors[field])
      ? (formik.errors[field] as string)
      : false;

  return (
    <form
      onSubmit={formik.handleSubmit}
      noValidate
      className="flex flex-col gap-4"
    >
      <AuthTextField
        id="sign-in-email"
        name="email"
        type="email"
        label={translateText(["email"])}
        autoComplete="email"
        autoFocus
        value={formik.values.email}
        error={fieldError("email")}
        onChange={formik.handleChange}
      />
      <AuthTextField
        id="sign-in-password"
        name="password"
        type="password"
        label={translateText(["password"])}
        autoComplete="current-password"
        value={formik.values.password}
        error={fieldError("password")}
        onChange={formik.handleChange}
      />
      {serverErrorKey && (
        <p role="alert" className="m-0 text-label text-danger">
          {translateText(["errors", serverErrorKey])}
        </p>
      )}
      <button
        type="submit"
        disabled={signIn.isPending}
        className="min-h-10 rounded-lg border-none bg-primary px-4 text-body font-medium text-white disabled:opacity-60"
      >
        {signIn.isPending
          ? translateText(["signingIn"])
          : translateText(["signIn"])}
      </button>
    </form>
  );
};

export default SignInForm;
