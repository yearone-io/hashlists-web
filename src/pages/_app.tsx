import React from 'react';
import { AppProps } from 'next/app';

import '@/app/globals.css';
import RootLayout from '@/app/layout';
import NavBar from '@/components/NavBar';

/**
 * The root component of this application. It wraps all pages
 * with the context providers and a consistent layout.
 *
 * @param { Component, pageProps } - Current page and its properties.
 */
function LUKSOdAppBoilerplate({ Component, pageProps }: AppProps) {
  return (
    <RootLayout>
      <NavBar />
      <Component {...pageProps} />
    </RootLayout>
  );
}

export default LUKSOdAppBoilerplate;
