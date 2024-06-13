import React from 'react';
import Head from 'next/head';
import { config } from '@/app/config';
import Footer from '@/components/Footer';
import { ChakraProvider } from '@chakra-ui/react';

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
      <ChakraProvider>
        <div>
          {children}
          <Footer />
        </div>
      </ChakraProvider>
    </div>
  );
}
