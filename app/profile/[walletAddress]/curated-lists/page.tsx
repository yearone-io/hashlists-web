'use client';
import CuratedListSmallCard from '@/components/CuratedListSmallCard';
import SignInBox from '@/components/SignInBox';
import {
  getAllNetworksUserAssets,
  getAssetBasicInfo,
} from '@/services/HashlistsProtocolService';
import { IInitialCuratedList, ILSP8Asset } from '@/types/lsp8Data';
import {
  Box,
  Button,
  Center,
  Flex,
  Grid,
  Heading,
  Spinner,
} from '@chakra-ui/react';
import { useWeb3ModalAccount } from '@web3modal/ethers/react';
import React, { useEffect, useState } from 'react';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const [loading, setLoading] = useState<boolean>(true);
  const itemsPerLoad = 8;
  const [curatedListAddresses, setCuratedListAddresses] = useState<
    IInitialCuratedList[]
  >([]); //we need to keep address and networkId
  const [curatedItems, setCuratedItems] = useState<Set<ILSP8Asset>>(new Set()); // Use a Set to avoid duplicates
  const [currentLoadIndex, setCurrentLoadIndex] = useState<number>(0);
  const { address } = useWeb3ModalAccount();

  // Utility function to introduce a delay
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // get all the curated lists addresses for the user
  useEffect(() => {
    const getUserCuratedLists = async () => {
      try {
        const listAddresses = await getAllNetworksUserAssets(address as string);
        // add to state an array of objects with all the curated list with the network id
        setCuratedListAddresses(listAddresses);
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
        const initialItems = await Promise.all(
          initialAddresses.map(async (asset: any, index: number) => {
            await delay(index * 200); // Delay each call by 200ms multiplied by its index
            return await getAssetBasicInfo(
              asset.networkId,
              asset.mintedAssetAddress
            );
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

    if (curatedListAddresses.length > 0) {
      fetchInitialData();
    }
  }, [curatedListAddresses]);

  const loadMoreItems = async () => {
    const start = currentLoadIndex;
    const end = start + itemsPerLoad;
    const currentAddresses = curatedListAddresses.slice(start, end);
    const newItems = await Promise.all(
      currentAddresses.map(async (asset: any, index: number) => {
        await delay(index * 200); // Delay each call by 200ms multiplied by its index
        return getAssetBasicInfo(asset.networkId, asset.mintedAssetAddress);
      })
    );

    // // Add items to the Set to avoid duplicates
    const updatedItems = new Set(curatedItems);
    newItems.forEach(item => {
      if (item) {
        updatedItems.add(item);
      }
    });

    setCuratedItems(updatedItems);
    setCurrentLoadIndex(end);
  };

  if (loading && address) {
    return (
      <Center>
        <Spinner size="xl" />
      </Center>
    );
  }

  if (!address) {
    return (
      <Flex
        height="100%"
        w="100%"
        alignContent="center"
        justifyContent="center"
        pt={4}
      >
        <SignInBox boxText={'Sign in to see your Curated Lists'} />
      </Flex>
    );
  }

  return (
    <Box p="8">
      <Heading as="h1" mb="6">
        Your Curated Lists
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
