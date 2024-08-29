'use client';
import React, { useEffect, useState } from 'react';
import { Center, Heading, Spinner, Button, Flex } from '@chakra-ui/react';
import CuratedListSmallCard from '../../../components/CuratedListSmallCard';
import {
  fetchAllMintedCuratedLists,
  getAssetBasicInfo,
} from '../../../services/HashlistsProtocolService';
import { ILSP8Asset } from '@/types/lsp8Data';
import WalletNetworkSelectorButton from '@/components/AppNetworSelectorDropdown';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const [curatedListAddresses, setCuratedListAddresses] = useState<string[]>(
    []
  );
  const [curatedItems, setCuratedItems] = useState<ILSP8Asset[]>([]);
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
        setCuratedListAddresses(addresses);

        // Load the first items directly here
        const initialAddresses = addresses.slice(0, itemsPerLoad);
        const initialItems = await Promise.all(
          initialAddresses.map(async (address: string, index: number) => {
            await delay(index * 200); // Delay each call by 200ms multiplied by its index
            const listBasicInfo = await getAssetBasicInfo(networkId, address);
            return listBasicInfo ? listBasicInfo : ({} as ILSP8Asset);
          })
        );
        setCuratedItems((prevItems: ILSP8Asset[]) => {
          const newItems = [...prevItems, ...initialItems];
          // remove duplicate objects if address matches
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

    fetchInitialData();
  }, [networkId]);

  const loadMoreItems = async () => {
    const start = currentLoadIndex;
    const end = start + itemsPerLoad;
    const currentAddresses = curatedListAddresses.slice(start, end);
    const newItems = await Promise.all(
      currentAddresses.map(async (address, index) => {
        await delay(index * 200); // Delay each call by 200ms multiplied by its index
        const listBasicInfo = await getAssetBasicInfo(networkId, address);
        return listBasicInfo ? listBasicInfo : ({} as ILSP8Asset);
      })
    );

    // Add items to the Set to avoid duplicates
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
      <Center>
        <Spinner size="xl" />
      </Center>
    );
  }

  return (
    <Flex
      display="flex"
      w={'100%'}
      py={6}
      px={'50px'}
      flexDirection={'column'}
      gap={3}
    >
      <Flex flexDir={'row'} w={'100%'} gap={3} alignItems={'center'}>
        <Heading
          fontSize={'lg'}
          fontWeight={600}
          fontFamily={'Tomorrow'}
          color={'#053241'}
        >
          Viewing lists on
        </Heading>
        <WalletNetworkSelectorButton
          currentNetwork={parseInt(params.networkId)}
          urlTemplate={(networkId: number): string =>
            `/curated-list/${networkId}`
          }
        />
      </Flex>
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
    </Flex>
  );
}
