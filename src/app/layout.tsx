import React from 'react';
import Head from 'next/head';
import { config } from '@/app/config';
import Footer from '@/components/Footer';
import { AppKit } from '@/contexts/web3modal';
import { ChakraProvider } from '@chakra-ui/react';
import theme from './theme';
import { ProfileProvider } from '@/contexts/ProfileContext';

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
      </Head>
      <AppKit>
        <ChakraProvider theme={theme}>
          <ProfileProvider>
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
          </ProfileProvider>
        </ChakraProvider>
      </AppKit>
    </div>
  );
}
