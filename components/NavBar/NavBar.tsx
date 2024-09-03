'use client';
import React from 'react';
import Link from 'next/link';
import { Box, Flex, Image } from '@chakra-ui/react';
import WalletConnectButton from '@/components/WalletConnectButton';
import WalletNetworkSelectorButton from '@/components/WalletNetworSelectorButton';

/**
 * Provides a top navigation bar including links to all pages.
 */
const NavBar = () => {
  return (
    <nav>
      <Flex
        justify="space-between"
        alignItems="center"
        p="20px 50px"
        borderBottom={`2px solid`}
        borderColor={'hashlists.grey'}
        height={'85px'}
      >
        <Box>
          <Link
            href="/"
            className="flex py-5 text-gray-700 hover:text-gray-900"
          >
            <Image src="/logo.svg" alt="Hashlists logo" />
          </Link>
        </Box>
        <Flex gap={2}>
          <Flex>
            <WalletNetworkSelectorButton />
          </Flex>
          <Flex alignItems="center">
            <WalletConnectButton />
          </Flex>
        </Flex>
      </Flex>
    </nav>
  );
};

export default NavBar;
