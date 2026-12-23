import { Head, Html, Main, NextScript } from "next/document";

import { THEME_SCRIPT } from "~community/common/constants/themeConstants";

const Document = () => (
  <Html lang="en">
    <Head>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
    </Head>
    <body>
      <Main />
      <NextScript />
    </body>
  </Html>
);

export default Document;
