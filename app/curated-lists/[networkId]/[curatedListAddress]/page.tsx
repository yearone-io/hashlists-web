'use client';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Flex,
  useToast,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Link,
  Button,
} from '@chakra-ui/react';
import { supportedNetworks } from '@/constants/supportedNetworks';
import { getEntries } from '@/services/CuratedListService';
import { ICuratedListEntry, ILSP8Asset } from '@/types/lsp8Data';
import { bytes32ToAddress } from '@/utils/fieldValidations';
import { getAssetBasicInfo } from '@/services/HashlistsProtocolService';
import CuratedListCard from '@/components/CuratedListCard';
import { validNetworkIds } from '@/utils/utils';
import Entries from '@/components/CurationEntries/Entries';
import { useWeb3ModalAccount } from '@web3modal/ethers/react';
import NextError from 'next/error';

export default function CuratedList({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const { address: walletAddress, isConnected } = useWeb3ModalAccount();
  const toast = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(true); // Consolidated loading state
  const [isOwnerConnected, setIsOwnerConnected] = useState<boolean>(false);
  const [curatedListInfo, setCuratedListInfo] = useState<ILSP8Asset | null>(
    null
  );
  const [currentTableEntries, setCurrentTableEntries] = useState<
    ICuratedListEntry[]
  >([]);
  const urlNetworkId = parseInt(params.networkId);

  // Memoized fetch function for curated list and entries
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch curated list info
      const curatedListData = await getAssetBasicInfo(
        urlNetworkId,
        params.curatedListAddress
      );
      if (!curatedListData) throw new Error('Curated list not found');
      setCuratedListInfo(curatedListData);

      // Fetch entries
      const entries = await getEntries(urlNetworkId, params.curatedListAddress);
      const formattedEntries = entries.map((entry: ICuratedListEntry) => ({
        ...entry,
        addressOfEntry: bytes32ToAddress(entry.addressOfEntry).toLowerCase(),
      }));
      setCurrentTableEntries(formattedEntries);
    } catch (error: any) {
      console.error('Error fetching data', error);
      toast({
        title: 'Error fetching data',
        description: error.message || 'An unexpected error occurred',
        status: 'error',
        duration: 9000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  }, [urlNetworkId, params.curatedListAddress, toast]);

  // Fetch data on mount or when params change
  useEffect(() => {
    if (!validNetworkIds.includes(urlNetworkId)) return;
    fetchData();
  }, [fetchData, urlNetworkId]);

  // Check ownership status
  useEffect(() => {
    if (isConnected && walletAddress && curatedListInfo?.creators) {
      const isOwner = curatedListInfo.creators
        .map(creator => creator.toLowerCase())
        .includes(walletAddress.toLowerCase());
      setIsOwnerConnected(isOwner);
    } else {
      setIsOwnerConnected(false);
    }
  }, [isConnected, walletAddress, curatedListInfo]);

  const renderCuratedList = () => {
    if (isLoading) {
      return <Box>Loading...</Box>;
    }
    if (!curatedListInfo) {
      return <Box>Curated list not found</Box>;
    }
    return <CuratedListCard asset={curatedListInfo} chainId={urlNetworkId} />;
  };

  if (urlNetworkId && !validNetworkIds.includes(urlNetworkId)) {
    return <NextError statusCode={404} />;
  }

  return (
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
            {`${supportedNetworks[params.networkId].name} Curations`}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink
            href={`/curated-lists/${params.networkId}/${params.curatedListAddress}`}
          >
            {curatedListInfo?.name || 'Loading...'}
          </BreadcrumbLink>
        </BreadcrumbItem>
        {isOwnerConnected && !isLoading && (
          <Flex gap={2} alignItems={'center'}>
            <Link
              href={`/curated-lists/${params.networkId}/${params.curatedListAddress}/edit-details`}
            >
              <Button
                color={'hashlists.grey'}
                borderRadius="10px"
                border="1px solid var(--chakra-colors-hashlists-grey)"
                fontFamily={'Montserrat'}
                fontWeight={500}
                backgroundColor={'hashlists.yellow'}
              >
                Edit Details
              </Button>
            </Link>
            <Link
              href={`/curated-lists/${params.networkId}/${params.curatedListAddress}/edit-entries`}
            >
              <Button
                color={'hashlists.grey'}
                borderRadius="10px"
                border="1px solid var(--chakra-colors-hashlists-grey)"
                fontFamily={'Montserrat'}
                fontWeight={500}
                backgroundColor={'hashlists.yellow'}
              >
                Edit Entries
              </Button>
            </Link>
          </Flex>
        )}
      </Breadcrumb>
      <Flex gap={90} flexDir={['column', 'column', 'row']}>
        {renderCuratedList()}
      </Flex>
      <Entries
        networkId={urlNetworkId}
        entries={currentTableEntries}
        isLoading={isLoading}
      />
    </>
  );
}
