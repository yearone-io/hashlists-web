import React from 'react';
import Head from 'next/head';
import '@fontsource/tomorrow';
import '@fontsource/montserrat';
import { config } from '@/app/config';
import Footer from '@/components/Footer';
import { AppKit } from '@/contexts/web3modal';
import { ChakraProvider } from '@chakra-ui/react';
import theme from './theme';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
      <Head>
        <title>{config.metadata.title}</title>
        <meta name="description" content={config.metadata.description} />
        <link rel="icon" href="/images/favicon.ico" sizes="any" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700&family=Tomorrow:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </Head>
      <AppKit>
        <ChakraProvider theme={theme}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              minHeight: '100vh',
            }}
          >
            <div style={{ flex: 1 }}>{children}</div>
            <Footer />
          </div>
        </ChakraProvider>
      </AppKit>
    </div>
  );
}
