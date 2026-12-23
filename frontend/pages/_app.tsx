import { useState } from "react";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AppProps } from "next/app";
import Head from "next/head";

import Toast from "~community/common/components/molecules/Toast/Toast";
import useTheme from "~community/common/hooks/useTheme";
import "~community/common/i18n/i18n";

import "~styles/globals.css";

const App = ({ Component, pageProps }: AppProps) => {
  const [queryClient] = useState(() => new QueryClient());
  useTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <Head>
        <title>Vault</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Component {...pageProps} />
      <Toast />
    </QueryClientProvider>
  );
};

export default App;
