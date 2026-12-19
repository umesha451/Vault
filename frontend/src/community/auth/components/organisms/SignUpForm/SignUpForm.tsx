import { FC, useState } from "react";

import { AxiosError } from "axios";
import { useFormik } from "formik";
import Router from "next/router";

import { useSignUp } from "~community/auth/api/AuthApi";
import AuthTextField from "~community/auth/components/molecules/AuthTextField/AuthTextField";
import { MIN_PASSWORD_LENGTH } from "~community/auth/constants/authConstants";
import { SignUpFormData } from "~community/auth/types/AuthTypes";
import {
  getAuthErrorKey,
  signUpValidation
} from "~community/auth/utils/validations";
import { ROUTES } from "~community/common/constants/routes";
import useTranslator from "~community/common/hooks/useTranslator";
import { getMessageKey } from "~community/common/utils/apiErrors";

/** Beta sign-up: the backend accepts only allow-listed emails. */
const SignUpForm: FC = () => {
  const translateText = useTranslator("authModule", "form");
  const [serverErrorKey, setServerErrorKey] = useState<string | null>(null);

  const signUp = useSignUp(
    () => Router.replace(ROUTES.HOME),
    (error: AxiosError) =>
      setServerErrorKey(getAuthErrorKey(getMessageKey(error)))
  );

  const formik = useFormik<SignUpFormData>({
    initialValues: { name: "", email: "", password: "" },
    validationSchema: signUpValidation(translateText),
    validateOnBlur: false,
    onSubmit: (values) => {
      if (signUp.isPending) return;
      setServerErrorKey(null);
      signUp.mutate({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password
      });
    }
  });

  const fieldError = (field: keyof SignUpFormData): string | false =>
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
        id="sign-up-name"
        name="name"
        type="text"
        label={translateText(["name"])}
        autoComplete="name"
        autoFocus
        value={formik.values.name}
        error={fieldError("name")}
        onChange={formik.handleChange}
      />
      <AuthTextField
        id="sign-up-email"
        name="email"
        type="email"
        label={translateText(["email"])}
        autoComplete="email"
        value={formik.values.email}
        error={fieldError("email")}
        onChange={formik.handleChange}
      />
      <AuthTextField
        id="sign-up-password"
        name="password"
        type="password"
        label={translateText(["password"])}
        autoComplete="new-password"
        hint={translateText(["passwordHint"], { min: MIN_PASSWORD_LENGTH })}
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
        disabled={signUp.isPending}
        className="min-h-10 rounded-lg border-none bg-primary px-4 text-body font-medium text-white disabled:opacity-60"
      >
        {signUp.isPending
          ? translateText(["creatingAccount"])
          : translateText(["createAccount"])}
      </button>
    </form>
  );
};

export default SignUpForm;
