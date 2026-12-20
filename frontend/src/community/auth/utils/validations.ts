import { ParsedUrlQuery } from "querystring";
import * as Yup from "yup";

import {
  MAX_NAME_LENGTH,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH
} from "~community/auth/constants/authConstants";
import {
  AUTH_ERROR_EMAIL_NOT_INVITED,
  AUTH_ERROR_EMAIL_TAKEN,
  AUTH_ERROR_INVALID_CREDENTIALS
} from "~community/common/constants/errorMessageKeys";
import { ROUTES } from "~community/common/constants/routes";
import { TranslateText } from "~community/common/hooks/useTranslator";

const emailField = (translateText: TranslateText) =>
  Yup.string()
    .trim()
    .required(translateText(["emailRequired"]))
    .email(translateText(["emailInvalid"]));

export const signInValidation = (translateText: TranslateText) =>
  Yup.object({
    email: emailField(translateText),
    password: Yup.string().required(translateText(["passwordRequired"]))
  });

export const signUpValidation = (translateText: TranslateText) =>
  Yup.object({
    name: Yup.string()
      .trim()
      .required(translateText(["nameRequired"]))
      .max(
        MAX_NAME_LENGTH,
        translateText(["nameTooLong"], { max: MAX_NAME_LENGTH })
      ),
    email: emailField(translateText),
    password: Yup.string()
      .required(translateText(["passwordRequired"]))
      .min(
        MIN_PASSWORD_LENGTH,
        translateText(["passwordTooShort"], { min: MIN_PASSWORD_LENGTH })
      )
      .max(
        MAX_PASSWORD_LENGTH,
        translateText(["passwordTooLong"], { max: MAX_PASSWORD_LENGTH })
      )
  });

/** Maps the backend messageKey of a failed sign-in/sign-up to a translation key. */
export const getAuthErrorKey = (messageKey: string | null): string => {
  switch (messageKey) {
    case AUTH_ERROR_INVALID_CREDENTIALS:
      return "invalidCredentials";
    case AUTH_ERROR_EMAIL_NOT_INVITED:
      return "emailNotInvited";
    case AUTH_ERROR_EMAIL_TAKEN:
      return "emailTaken";
    default:
      return "generic";
  }
};

/**
 * Where to go after signing in: the page that sent the visitor to sign-in, if it is a
 * path on this site (never another origin, so the parameter cannot redirect elsewhere).
 */
export const getReturnPath = (next: ParsedUrlQuery[string]): string =>
  typeof next === "string" &&
  next.startsWith("/") &&
  !next.startsWith("//") &&
  !next.startsWith("/\\")
    ? next
    : ROUTES.HOME;
