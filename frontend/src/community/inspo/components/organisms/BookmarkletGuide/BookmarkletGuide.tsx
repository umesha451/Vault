import { FC, MouseEvent, useEffect, useRef } from "react";

import Link from "next/link";

import { ROUTES } from "~community/common/constants/routes";
import useTranslator from "~community/common/hooks/useTranslator";
import {
  MAX_EXCERPT_LENGTH,
  MAX_PIECE_TITLE_LENGTH
} from "~community/inspo/constants/inspoConstants";

/**
 * The "Save to Vault" bookmarklet and how to install it. The bookmarklet only opens Vault's
 * own /clip page in a small window with the page's URL, title and selection in the query:
 * nothing runs against the visited site, and the save happens on Vault's origin with the
 * user's session and CSRF token.
 */
const BookmarkletGuide: FC = () => {
  const translateText = useTranslator("inspoModule", "bookmarklet");
  const linkRef = useRef<HTMLAnchorElement>(null);

  // React blocks javascript: URLs in href, so the code is set on the element directly.
  useEffect(() => {
    const link = linkRef.current;
    if (!link) return;
    const clipUrl = window.location.origin + ROUTES.CLIP;
    const code =
      "(function(){var s=window.getSelection?String(window.getSelection()):'';" +
      "var q=new URLSearchParams({url:location.href," +
      `title:String(document.title).slice(0,${MAX_PIECE_TITLE_LENGTH}),` +
      `text:s.slice(0,${MAX_EXCERPT_LENGTH})});` +
      `window.open(${JSON.stringify(clipUrl)}+'?'+q.toString(),'vault-clip',` +
      "'width=440,height=420');})();void(0)";
    link.setAttribute("href", "javascript:" + code);
  }, []);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    event.preventDefault();
  };

  return (
    <main className="flex min-h-dvh justify-center bg-bg px-6 py-16 text-text">
      <article className="flex w-full max-w-[560px] flex-col gap-5">
        <h1 className="m-0 font-serif text-display font-semibold text-text-strong">
          {translateText(["title"])}
        </h1>
        <p className="m-0 text-body leading-relaxed text-text-soft">
          {translateText(["intro"])}
        </p>
        <div className="flex flex-col items-start gap-2 rounded-xl border border-divider bg-card p-5">
          <a
            ref={linkRef}
            onClick={handleClick}
            draggable
            className="cursor-grab rounded-lg bg-primary px-4 py-2 text-body font-medium text-white no-underline active:cursor-grabbing"
          >
            {translateText(["linkLabel"])}
          </a>
          <p className="m-0 text-caption text-text-muted">
            {translateText(["dragHint"])}
          </p>
        </div>
        <ol className="m-0 flex list-decimal flex-col gap-2 pl-5 text-body leading-relaxed text-text-soft">
          <li>{translateText(["steps", "showBar"])}</li>
          <li>{translateText(["steps", "drag"])}</li>
          <li>{translateText(["steps", "select"])}</li>
          <li>{translateText(["steps", "click"])}</li>
        </ol>
        <p className="m-0 text-label leading-relaxed text-text-muted">
          {translateText(["privacy"])}
        </p>
        <Link href={ROUTES.HOME} className="text-label text-accent">
          {translateText(["back"])}
        </Link>
      </article>
    </main>
  );
};

export default BookmarkletGuide;
