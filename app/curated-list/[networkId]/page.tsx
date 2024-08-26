'use client';
import React, { useEffect, useState, useRef } from 'react';
import { Box, Center, Heading, Spinner, Button } from '@chakra-ui/react';
import CuratedListSmallCard from '../../../components/CuratedListSmallCard';
import {
  fetchAllMintedCuratedLists,
  getAssetBasicInfo,
} from '../../../services/HashlistsProtocolService';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const [curatedListAddresses, setCuratedListAddresses] = useState<string[]>(
    []
  );
  const [curatedItems, setCuratedItems] = useState<Set<any>>(new Set()); // Use a Set to avoid duplicates
  const [loading, setLoading] = useState<boolean>(true);
  const networkId = parseInt(params.networkId);
  const itemsPerLoad = 8;
  const [currentLoadIndex, setCurrentLoadIndex] = useState<number>(0);
  const initialLoadExecuted = useRef<boolean>(false);

  // Utility function to introduce a delay
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Initial Load - runs only once
  useEffect(() => {
    if (initialLoadExecuted.current) return; // Prevents the effect from running multiple times
    const fetchInitialData = async () => {
      try {
        const addresses = await fetchAllMintedCuratedLists(networkId);
        console.log('All addresses', addresses);
        setCuratedListAddresses(addresses);

        // Load the first items directly here
        const initialAddresses = addresses.slice(0, itemsPerLoad);
        const initialItems = await Promise.all(
          initialAddresses.map(async (address, index) => {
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

    console.log('fetchInitialData');
    fetchInitialData();
    initialLoadExecuted.current = true; // Mark the initial load as executed
  }, [networkId]);

  const loadMoreItems = async () => {
    const start = currentLoadIndex;
    const end = start + itemsPerLoad;
    const currentAddresses = curatedListAddresses.slice(start, end);
    const newItems = await Promise.all(
      currentAddresses.map(async (address, index) => {
        await delay(index * 200); // Delay each call by 200ms multiplied by its index
        return await getAssetBasicInfo(networkId, address);
      })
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
      <CuratedListSmallCard
        curatedItems={Array.from(curatedItems)}
        networkId={networkId}
      />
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
