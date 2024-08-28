'use client';
import CuratedListSmallCard from '@/components/CuratedListSmallCard';
import SignInBox from '@/components/SignInBox';
import {
  getAssetBasicInfo,
  getBatchAssetsBasicInfo,
  getIssuedAssetsPerWallet,
} from '@/services/HashlistsProtocolService';
import { Box, Button, Center, Flex, Heading, Spinner } from '@chakra-ui/react';
import { useWeb3ModalAccount, useWeb3ModalProvider } from '@web3modal/ethers/react';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import React, { use, useEffect, useState } from 'react';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const [loading, setLoading] = useState<boolean>(true);
  const itemsPerLoad = 8;
  const [curatedListAddresses, setCuratedListAddresses] = useState<string[]>(
    []
  );
  const [curatedItems, setCuratedItems] = useState<Set<any>>(new Set()); // Use a Set to avoid duplicates
  const [currentLoadIndex, setCurrentLoadIndex] = useState<number>(0);
  const { address } = useWeb3ModalAccount();
  const { walletProvider } = useWeb3ModalProvider();

  const networkId = 4201; // todo

  // get all the curated lists addresses for the user
  useEffect(() => {
    const getUserCuratedLists = async () => {
      try {
        const listAddresses = await getIssuedAssetsPerWallet(
          networkId,
          address as string
        );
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
        const assetIds = curatedListAddresses.slice(0, itemsPerLoad);
        const provider = new BrowserProvider(walletProvider as Eip1193Provider);


        const batchData = await getBatchAssetsBasicInfo(
          provider,
          networkId,
          assetIds
        );
        

        // const initialItems = await Promise.all(
        //   initialAddresses.map(async (address: string, index: number) => {
        //     return await getAssetBasicInfo(networkId, address);
        //   })
        // );

        // // Add items to the Set to avoid duplicates
        // const uniqueInitialItems = new Set(curatedItems);
        // initialItems.forEach(item => {
        //   if (item) {
        //     uniqueInitialItems.add(item);
        //   }
        // });

        // setCuratedItems(uniqueInitialItems);
        // setCurrentLoadIndex(itemsPerLoad); // Update index after initial load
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
    // const newItems = await Promise.all(
    //   currentAddresses.map(async (address, index) => {
    //     await delay(index * 200); // Delay each call by 200ms multiplied by its index
    //     return await getAssetBasicInfo(networkId, address);
    //   })
    // );

    // // Add items to the Set to avoid duplicates
    // const updatedItems = new Set(curatedItems);
    // newItems.forEach(item => {
    //   if (item) {
    //     updatedItems.add(item);
    //   }
    // });

    // setCuratedItems(updatedItems);
    // setCurrentLoadIndex(end);
  };

  if (loading) {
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
