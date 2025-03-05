'use client';
import React, { useEffect, useState } from 'react';
import {
  Center,
  Flex,
  Button,
  Grid,
  Box,
  Text,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@chakra-ui/react';
import CuratedListSmallCard from '../../../components/CuratedListSmallCard';
import {
  fetchAllMintedCuratedLists,
  getAssetBasicInfo,
} from '@/services/HashlistsProtocolService';
import { IInitialCuratedList } from '@/types/lsp8Data';
import { ILSP8Asset } from '@/types/lsp8Data';
import WalletNetworkSelectorButton from '@/components/AppNetworSelectorDropdown';
import LightbulbLoader from '@/components/LightbulbLoader';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const [curationsData, setCurationsData] = useState<IInitialCuratedList[]>([]);
  const [loadedCuratedLists, setLoadedCuratedLists] = useState<ILSP8Asset[]>(
    []
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>();
  const networkId = parseInt(params.networkId);
  const listsPerLoad = 4;
  const [currentLoadIndex, setCurrentLoadIndex] = useState<number>(0);

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const curationsDataResponse =
          await fetchAllMintedCuratedLists(networkId);
        if (curationsDataResponse.length === 0) {
          setLoading(false);
          return;
        }
        setCurationsData(curationsDataResponse);

        const initialListsInfo = curationsDataResponse.slice(0, listsPerLoad);
        const initialCuratedLists = await Promise.all(
          initialListsInfo.map(
            async (list: IInitialCuratedList, index: number) => {
              await delay(index * 200);
              const listBasicInfo = await getAssetBasicInfo(
                list.networkId,
                list.mintedAssetAddress
              );
              return listBasicInfo || ({} as ILSP8Asset);
            }
          )
        );
        setLoadedCuratedLists(
          initialCuratedLists.filter(item => Object.keys(item).length > 0)
        );
        setCurrentLoadIndex(listsPerLoad);
      } catch (error: any) {
        console.error('Error fetching curated lists', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, [networkId]);

  const loadMoreItems = async () => {
    setLoading(true);
    try {
      const start = currentLoadIndex;
      const end = start + listsPerLoad;
      const currentAddresses = curationsData.slice(start, end);
      const newCuratedLists = await Promise.all(
        currentAddresses.map(async (asset, index) => {
          await delay(index * 200);
          const listBasicInfo = await getAssetBasicInfo(
            asset.networkId,
            asset.mintedAssetAddress
          );
          return listBasicInfo || ({} as ILSP8Asset);
        })
      );
      setLoadedCuratedLists(prevItems => [
        ...prevItems,
        ...newCuratedLists.filter(item => Object.keys(item).length > 0),
      ]);
      setCurrentLoadIndex(end);
    } catch (error: any) {
      console.error('Error loading more curated lists', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const displayGrid = () => {
    if (!loading && curationsData.length === 0) {
      return (
        <Box p="8">
          <Center>
            <Box fontSize="xl">No curated lists found.</Box>
          </Center>
        </Box>
      );
    }
    return (
      <Grid
        templateColumns={{
          base: '1fr',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(3, 1fr)',
          lg: 'repeat(4, 1fr)',
        }}
        gap={6}
      >
        {loadedCuratedLists.map(item => (
          <CuratedListSmallCard
            chainId={item.networkId as number}
            key={item.address}
            asset={item}
          />
        ))}
      </Grid>
    );
  };

  if (loading && loadedCuratedLists.length === 0) {
    return <LightbulbLoader />;
  }

  if (error) {
    return (
      <Box p="8">
        <Center>
          <Text color={'red'}>Error: {error}</Text>
        </Center>
      </Box>
    );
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
        <BreadcrumbItem isCurrentPage>
          <Flex flexDir={'row'} w={'100%'} gap={2} alignItems={'center'}>
            <WalletNetworkSelectorButton
              currentNetwork={networkId}
              urlTemplate={(networkId: number): string =>
                `/curated-lists/${networkId}`
              }
            />
            <Box>Curations</Box>
          </Flex>
        </BreadcrumbItem>
      </Breadcrumb>

      {displayGrid()}
      {currentLoadIndex < curationsData.length && (
        <Flex mt="4" flexDirection={'column'} w="100%" alignItems="center">
          <Button onClick={loadMoreItems} isLoading={loading}>
            Load More
          </Button>
        </Flex>
      )}
    </>
  );
}
