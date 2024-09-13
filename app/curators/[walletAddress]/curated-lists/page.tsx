'use client';
import CuratedListSmallCard from '@/components/CuratedListSmallCard';
import {
  getAllNetworksUserAssets,
  getAssetBasicInfo,
} from '@/services/HashlistsProtocolService';
import { IInitialCuratedList, ILSP8Asset } from '@/types/lsp8Data';
import { formatAddress } from '@/utils/utils';
import {
  Box,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Button,
  Center,
  Grid,
  Spinner,
} from '@chakra-ui/react';
import React, { useEffect, useState } from 'react';

export default function CuratorProfile({
  params,
}: {
  params: { walletAddress: string };
}) {
  const [loading, setLoading] = useState<boolean>(true);
  const itemsPerLoad = 8;
  const [curatedListAddresses, setCuratedListAddresses] = useState<
    IInitialCuratedList[]
  >([]); //we need to keep address and networkId
  const [curatedItems, setCuratedItems] = useState<ILSP8Asset[]>([]);
  const [currentLoadIndex, setCurrentLoadIndex] = useState<number>(0);
  const address = params.walletAddress;
  // Utility function to introduce a delay
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // get all the curated lists addresses for the user
  useEffect(() => {
    const getUserCuratedLists = async () => {
      try {
        const listAddresses = await getAllNetworksUserAssets(address as string);
        setCuratedListAddresses(listAddresses);
        if (listAddresses.length === 0) {
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching curated lists', error);
        setLoading(false);
      }
    };
    if (address) {
      getUserCuratedLists();
    }
  }, [address]);

  // get the metadata for each curated list
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const initialAddresses = curatedListAddresses.slice(0, itemsPerLoad);
        // No matter the network fetch the metadata of each asset
        let initialItems = await Promise.all(
          initialAddresses.map(
            async (asset: IInitialCuratedList, index: number) => {
              await delay(index * 200); // Delay each call by 200ms multiplied by its index
              const listBasicInfo = await getAssetBasicInfo(
                asset.networkId,
                asset.mintedAssetAddress
              );
              return listBasicInfo ? listBasicInfo : ({} as ILSP8Asset);
            }
          )
        );

        setCuratedItems((prevItems: ILSP8Asset[]) => {
          const newItems = [...prevItems, ...initialItems];
          return newItems.filter(
            (item, index, self) =>
              index === self.findIndex(t => t.address === item.address)
          );
        });
        setCurrentLoadIndex(itemsPerLoad); // Update index after initial load
      } catch (error) {
        console.error('Error fetching curated lists', error);
      } finally {
        setLoading(false);
      }
    };
    if (curatedListAddresses.length > 0) {
      fetchInitialData();
    }
  }, [curatedListAddresses]);

  const loadMoreItems = async () => {
    const start = currentLoadIndex;
    const end = start + itemsPerLoad;
    const currentAddresses = curatedListAddresses.slice(start, end);
    const newItems = await Promise.all(
      currentAddresses.map(async (asset, index) => {
        await delay(index * 200); // Delay each call by 200ms multiplied by its index
        const listBasicInfo = await getAssetBasicInfo(
          asset.networkId,
          asset.mintedAssetAddress
        );
        return listBasicInfo ? listBasicInfo : ({} as ILSP8Asset);
      })
    );

    setCuratedItems((prevItems: ILSP8Asset[]) => {
      const items = [...prevItems, ...newItems];
      // remove duplicate objects if address matches
      return items.filter(
        (item, index, self) =>
          index === self.findIndex(t => t.address === item.address)
      );
    });
    setCurrentLoadIndex(end);
  };

  if (loading) {
    return (
      <Box p="8">
        <Center>
          <Spinner size="xl" />
        </Center>
      </Box>
    );
  }

  if (!loading && curatedListAddresses.length === 0) {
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
            <BreadcrumbLink href="">Curators</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem isCurrentPage>
            <BreadcrumbLink href="">{formatAddress(address)}</BreadcrumbLink>
          </BreadcrumbItem>
        </Breadcrumb>
        <Center>
          <Box fontSize="xl">No curated lists found.</Box>
        </Center>
      </>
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
          <BreadcrumbLink href="">Curators</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink href="">{formatAddress(address)}</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Grid
        templateColumns={{
          base: '1fr',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(3, 1fr)',
          lg: 'repeat(4, 1fr)',
        }}
        gap={6}
      >
        {Array.from(curatedItems).map(item => (
          <CuratedListSmallCard
            chainId={item.networkId as number}
            key={item.address}
            asset={item}
          />
        ))}
      </Grid>
      {currentLoadIndex < curatedListAddresses.length && (
        <Center>
          <Button onClick={loadMoreItems} mt="4">
            Load More
          </Button>
        </Center>
      )}
    </>
  );
}
