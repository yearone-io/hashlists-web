'use client';
import React, { useEffect, useState } from 'react';
import { Box, Center, Heading, Spinner, Button, Grid } from '@chakra-ui/react';
import CuratedListSmallCard from '../../../components/CuratedListSmallCard';
import {
  fetchAllMintedCuratedLists,
  getAssetBasicInfo,
} from '../../../services/HashlistsProtocolService';
import { IInitialCuratedList } from '@/types/lsp8Data';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const [curatedListAddresses, setCuratedListAddresses] = useState<
    IInitialCuratedList[]
  >([]);
  const [curatedItems, setCuratedItems] = useState<Set<any>>(new Set()); // Use a Set to avoid duplicates
  const [loading, setLoading] = useState<boolean>(true);
  const networkId = parseInt(params.networkId);
  const itemsPerLoad = 8;
  const [currentLoadIndex, setCurrentLoadIndex] = useState<number>(0);

  // Utility function to introduce a delay
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Initial Load - runs only once
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const addresses = await fetchAllMintedCuratedLists(networkId);
        console.log('All addresses', addresses);
        setCuratedListAddresses(
          addresses.map((address: string) => {
            return { mintedAssetAddress: address, networkId: networkId };
          })
        );

        // Load the first items directly here
        const initialAddresses = addresses.slice(0, itemsPerLoad);
        const initialItems = await Promise.all(
          initialAddresses.map(async (address: string, index: number) => {
            await delay(index * 200); // Delay each call by 200ms multiplied by its index
            return await getAssetBasicInfo(networkId, address);
          })
        );

        // Add items to the Set to avoid duplicates
        const uniqueInitialItems = new Set(curatedItems);
        initialItems.forEach(item => {
          if (item) {
            uniqueInitialItems.add(item);
          }
        });

        setCuratedItems(uniqueInitialItems);
        setCurrentLoadIndex(itemsPerLoad); // Update index after initial load
      } catch (error) {
        console.error('Error fetching curated lists', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [networkId]);

  const loadMoreItems = async () => {
    const start = currentLoadIndex;
    const end = start + itemsPerLoad;
    const currentAddresses = curatedListAddresses.slice(start, end);
    const newItems = await Promise.all(
      currentAddresses.map(
        async (asset: IInitialCuratedList, index: number) => {
          await delay(index * 200); // Delay each call by 200ms multiplied by its index
          return await getAssetBasicInfo(
            asset.networkId,
            asset.mintedAssetAddress
          );
        }
      )
    );

    // Add items to the Set to avoid duplicates
    const updatedItems = new Set(curatedItems);
    newItems.forEach(item => {
      if (item) {
        updatedItems.add(item);
      }
    });

    setCuratedItems(updatedItems);
    setCurrentLoadIndex(end);
  };

  if (loading) {
    return (
      <Center>
        <Spinner size="xl" />
      </Center>
    );
  }

  return (
    <Box p="8">
      <Heading as="h1" mb="6">
        Latest
      </Heading>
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
          <CuratedListSmallCard key={item.address} item={item} />
        ))}
      </Grid>
      {currentLoadIndex < curatedListAddresses.length && (
        <Center>
          <Button onClick={loadMoreItems} mt="4">
            Load More
          </Button>
        </Center>
      )}
    </Box>
  );
}
