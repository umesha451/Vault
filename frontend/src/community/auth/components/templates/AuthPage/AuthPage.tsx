import { FC, ReactNode } from "react";

import Link from "next/link";

import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  title: string;
  footerText: string;
  footerLinkLabel: string;
  footerHref: string;
  children: ReactNode;
}

/** Centred card used by the sign-in and sign-up pages. */
const AuthPage: FC<Props> = ({
  title,
  footerText,
  footerLinkLabel,
  footerHref,
  children
}) => {
  const translateText = useTranslator("authModule", "page");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg px-4 py-10">
      <div className="flex w-full max-w-[380px] flex-col gap-6 rounded-2xl border border-border bg-panel p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <div
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-lg bg-accent-bg text-accent-logo"
          >
            <Icon name={IconName.LOGO} size={18} />
          </div>
          <span className="font-serif text-article font-semibold">
            {translateText(["appName"])}
          </span>
        </div>
        <h1 className="m-0 text-title font-semibold text-text-strong">
          {title}
        </h1>
        {children}
        <p className="m-0 text-label text-text-muted">
          {footerText}{" "}
          <Link href={footerHref} className="text-accent-text underline">
            {footerLinkLabel}
          </Link>
        </p>
      </div>
    </main>
  );
};

export default AuthPage;
