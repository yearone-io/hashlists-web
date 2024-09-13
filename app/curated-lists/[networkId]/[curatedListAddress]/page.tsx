'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Error from 'next/error';
import {
  Box,
  Flex,
  Heading,
  useToast,
  Image,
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

export default function CuratedList({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const {
    address: walletAddress,
    chainId: walletNetworkId,
    isConnected,
  } = useWeb3ModalAccount();

  const toast = useToast();
  const [isLoadingCuratedList, setIsLoadingCuratedList] =
    useState<boolean>(true);
  const [isOwnerConnected, setIsOwnerConnected] = useState<boolean>(true);
  const [isLoadingEntries, setIsLoadingEntries] = useState<boolean>(true);
  const [curatedListInfo, setCuratedListInfo] = useState<ILSP8Asset | null>(
    null
  );
  const [currentTableEntries, setCurrentTableEntries] = useState<
    ICuratedListEntry[]
  >([]);
  const urlNetworkId = parseInt(params.networkId as string);

  const fetchListEntries = useCallback(async () => {
    setIsLoadingEntries(true);
    if (params.curatedListAddress && !isLoadingCuratedList) {
      try {
        const entries = await getEntries(
          urlNetworkId,
          params.curatedListAddress as string
        );
        const initialTableEntries: ICuratedListEntry[] = entries.map(
          (entry: ICuratedListEntry): ICuratedListEntry => ({
            ...entry,
            addressOfEntry: bytes32ToAddress(
              entry.addressOfEntry
            ).toLowerCase(),
          })
        );
        setCurrentTableEntries(initialTableEntries);
      } catch (error: any) {
        console.error('Error fetching token IDs', error);
        toast({
          title: 'Error fetching token IDs',
          description: error.message,
          status: 'error',
          duration: 9000,
          isClosable: true,
        });
      } finally {
        setIsLoadingEntries(false);
      }
    }
  }, [toast, params.curatedListAddress, isLoadingCuratedList, urlNetworkId]);

  // Fetch list entry ids
  useEffect(() => {
    fetchListEntries();
  }, [
    fetchListEntries,
    urlNetworkId,
    params.curatedListAddress,
    isLoadingCuratedList,
    toast,
  ]);

  useEffect(() => {
    const fetchCuratedList = async () => {
      setIsLoadingCuratedList(true);
      if (urlNetworkId && params.curatedListAddress) {
        try {
          const curatedListData = await getAssetBasicInfo(
            urlNetworkId,
            params.curatedListAddress as string
          );
          setCuratedListInfo(curatedListData);
          setIsLoadingCuratedList(false);
        } catch (error: any) {
          console.error('Error fetching curated list', error);
          setIsLoadingCuratedList(false);
          toast({
            title: 'Error fetching curated list',
            description: error.message,
            status: 'error',
            duration: 9000,
            isClosable: true,
          });
        }
      }
    };

    fetchCuratedList();
  }, [urlNetworkId, params.curatedListAddress, toast]);

  useEffect(() => {
    if (
      isConnected &&
      walletAddress &&
      curatedListInfo?.creators
        .map(creator => creator.toLowerCase())
        .includes(walletAddress.toLowerCase())
    ) {
      setIsOwnerConnected(true);
    } else {
      setIsOwnerConnected(false);
    }
  }, [
    isConnected,
    walletAddress,
    urlNetworkId,
    walletNetworkId,
    curatedListInfo?.creators,
  ]);

  const renderCuratedList = () => {
    if (isLoadingCuratedList) {
      return <Box>Loading...</Box>;
    } else if (curatedListInfo) {
      return <CuratedListCard asset={curatedListInfo} chainId={urlNetworkId} />;
    } else {
      return <Box>Curated list not found</Box>;
    }
  };

  if (urlNetworkId && !validNetworkIds.includes(urlNetworkId)) {
    return <Error statusCode={404} />;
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
            {curatedListInfo?.name}
          </BreadcrumbLink>
        </BreadcrumbItem>
        {isOwnerConnected && !isLoadingCuratedList && (
          <Flex
            flexDirection={'row'}
            gap={2}
            justifyContent={'center'}
            alignItems={'center'}
          >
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
        networkId={parseInt(params.networkId)}
        entries={currentTableEntries}
        isLoading={isLoadingEntries}
      />
    </>
  );
}
