'use client';
import React, { useEffect, useState } from 'react';

import {
  Box,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Flex,
  Input,
} from '@chakra-ui/react';
import { useWeb3ModalAccount } from '@web3modal/ethers/react';
import SignInBox from '@/components/SignInBox';
import WalletNetworkSelectorButton from '@/components/AppNetworSelectorDropdown';
import EntryMetadata from '@/components/CurationEntries/EntryMetadata';
import { isValidEVMAddress } from '@/utils/fieldValidations';

export default function Page({ params }: { params: { networkId: string } }) {
  const { address, chainId: walletNetworkId } = useWeb3ModalAccount();
  const [isUserConnected, setIsUserConnected] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>('');
  const [targetAddress, setTargetAddress] = useState<string>('');
  useEffect(() => {
    if (inputValue && isValidEVMAddress(inputValue)) {
      setTargetAddress(inputValue);
    }
  }, [inputValue]);

  useEffect(() => {
    if (address) {
      setIsUserConnected(true);
    }
  }, [address]);
  // create button appears when user is connected to valid network
  return walletNetworkId && isUserConnected ? (
    <>
      <Breadcrumb
        separator="/"
        color={'hashlists.orange'}
        fontFamily={'Tomorrow'}
        fontWeight={600}
      >
        <BreadcrumbItem>
          <BreadcrumbLink href="/">#</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink isCurrentPage mr={2}>
            {'Verify Address Metadata'}
          </BreadcrumbLink>
          <WalletNetworkSelectorButton
            currentNetwork={parseInt(params.networkId)}
            urlTemplate={(networkId: number): string =>
              `/curated-lists/${networkId}/verify`
            }
          />
        </BreadcrumbItem>
      </Breadcrumb>
      <Flex
        display="flex"
        w={'100%'}
        flexDirection={'row'}
        flexWrap={'wrap'}
        gap={16}
      >
        <Box flex="1" w={'100%'} maxWidth="800px">
          <Input
            color="hashlists.grey"
            name="addressOfEntry"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Paste item contract address"
            border="none"
            autoComplete="off"
            maxLength={42}
          />
          <EntryMetadata
            addressOfEntry={targetAddress}
            networkId={parseInt(params.networkId)}
            showVerificationWarnings={true}
          />
        </Box>
      </Flex>
    </>
  ) : (
    <>
      <Breadcrumb
        separator="/"
        color={'hashlists.orange'}
        fontFamily={'Tomorrow'}
        fontWeight={600}
      >
        <BreadcrumbItem>
          <BreadcrumbLink href="/">#</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href={`/curated-lists/${params.networkId}`}>
            {'Curations'}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink href="" mr={2}>
            Update Protocol Metadata
          </BreadcrumbLink>
          <WalletNetworkSelectorButton
            currentNetwork={parseInt(params.networkId)}
            urlTemplate={(networkId: number): string =>
              `/curated-lists/${networkId}/protocol-metadata`
            }
          />
        </BreadcrumbItem>
      </Breadcrumb>
      <Flex
        height="100%"
        w="100%"
        alignContent="center"
        justifyContent="center"
        pt={4}
      >
        <SignInBox boxText={'Sign in to create a new hashlist'} />
      </Flex>
    </>
  );
}
