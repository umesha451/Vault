import { ChangeEvent, FC, useState } from "react";

import { AxiosError } from "axios";
import { useFormik } from "formik";
import Link from "next/link";
import * as Yup from "yup";

import AuthTextField from "~community/auth/components/molecules/AuthTextField/AuthTextField";
import ConfirmDialog from "~community/common/components/organisms/ConfirmDialog/ConfirmDialog";
import ThemePicker from "~community/common/components/organisms/ThemePicker/ThemePicker";
import { USER_ERROR_WRONG_PASSWORD } from "~community/common/constants/errorMessageKeys";
import { ROUTES } from "~community/common/constants/routes";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useTranslator from "~community/common/hooks/useTranslator";
import { getMessageKey } from "~community/common/utils/apiErrors";
import { useGetCurrentUser } from "~community/user/api/UserApi";
import { DeleteAccountFormData } from "~community/user/types/UserTypes";
import useDeleteAccount from "~community/workspace/hooks/useDeleteAccount";

/** The signed-in user's details, how to export, and deleting the account with all its data. */
const AccountSettings: FC = () => {
  const translateText = useTranslator("workspaceModule", "account");
  const showErrorToast = useApiErrorToast();
  const { data: user } = useGetCurrentUser();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isWrongPassword, setIsWrongPassword] = useState(false);

  const handleDeleteFailed = (error: AxiosError): void => {
    if (getMessageKey(error) === USER_ERROR_WRONG_PASSWORD) {
      setIsWrongPassword(true);
      return;
    }
    showErrorToast(error);
  };

  const deleteAccount = useDeleteAccount(handleDeleteFailed);

  const formik = useFormik<DeleteAccountFormData>({
    initialValues: { password: "" },
    validationSchema: Yup.object({
      password: Yup.string().required(translateText(["passwordRequired"]))
    }),
    validateOnBlur: false,
    onSubmit: () => setIsConfirming(true)
  });

  const handleConfirm = (): void => {
    setIsConfirming(false);
    setIsWrongPassword(false);
    deleteAccount.mutate({ password: formik.values.password });
  };

  const getPasswordError = (): string | false => {
    if (isWrongPassword) return translateText(["wrongPassword"]);
    if (formik.submitCount > 0 && formik.errors.password)
      return formik.errors.password;
    return false;
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setIsWrongPassword(false);
    formik.handleChange(event);
  };

  return (
    <main className="flex min-h-dvh justify-center bg-bg px-6 py-16 text-text">
      <div className="flex w-full max-w-[520px] flex-col gap-8">
        <h1 className="m-0 font-serif text-display font-semibold text-text-strong">
          {translateText(["title"])}
        </h1>

        {user && (
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body">
            <dt className="text-text-muted">{translateText(["name"])}</dt>
            <dd className="m-0 min-w-0 break-words text-text-strong">
              {user.name}
            </dd>
            <dt className="text-text-muted">{translateText(["email"])}</dt>
            <dd className="m-0 min-w-0 break-words text-text-strong">
              {user.email}
            </dd>
          </dl>
        )}

        <ThemePicker />

        <section
          aria-labelledby="account-export-title"
          className="flex flex-col gap-2"
        >
          <h2
            id="account-export-title"
            className="m-0 text-body font-semibold text-text-strong"
          >
            {translateText(["exportTitle"])}
          </h2>
          <p className="m-0 text-label leading-relaxed text-text-soft">
            {translateText(["exportDescription"])}
          </p>
        </section>

        <section
          aria-labelledby="account-delete-title"
          className="flex flex-col gap-3 rounded-xl border border-danger-strong/40 p-5"
        >
          <h2
            id="account-delete-title"
            className="m-0 text-body font-semibold text-text-strong"
          >
            {translateText(["deleteTitle"])}
          </h2>
          <p className="m-0 text-label leading-relaxed text-text-soft">
            {translateText(["deleteDescription"])}
          </p>
          <form
            onSubmit={formik.handleSubmit}
            noValidate
            className="flex flex-col gap-3"
          >
            <AuthTextField
              id="delete-account-password"
              name="password"
              type="password"
              label={translateText(["password"])}
              hint={translateText(["passwordHint"])}
              autoComplete="current-password"
              value={formik.values.password}
              error={getPasswordError()}
              onChange={handlePasswordChange}
            />
            <button
              type="submit"
              disabled={deleteAccount.isPending}
              className="min-h-10 self-start rounded-lg border-none bg-danger-strong px-4 text-body font-medium text-white disabled:opacity-60"
            >
              {translateText(["deleteButton"])}
            </button>
          </form>
        </section>

        <Link href={ROUTES.HOME} className="text-label text-accent">
          {translateText(["back"])}
        </Link>
      </div>

      <ConfirmDialog
        content={
          isConfirming
            ? {
                title: translateText(["confirmTitle"]),
                description: translateText(["confirmDescription"])
              }
            : null
        }
        confirmLabel={translateText(["confirm"])}
        cancelLabel={translateText(["cancel"])}
        isPending={deleteAccount.isPending}
        onConfirm={handleConfirm}
        onClose={() => setIsConfirming(false)}
      />
    </main>
  );
};

export default AccountSettings;
