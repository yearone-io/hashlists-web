'use client';
import CuratedListSmallCard from '@/components/CuratedListSmallCard';
import SignInBox from '@/components/SignInBox';
import { getIssuedAssetsPerWallet } from '@/services/HashlistsProtocolService';
import { Box, Button, Center, Flex, Heading, Spinner } from '@chakra-ui/react';
import { useWeb3ModalAccount } from '@web3modal/ethers/react';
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

  const networkId = 4201; // todo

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
