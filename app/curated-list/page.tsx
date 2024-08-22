'use client';
import React, { use, useEffect, useState } from 'react';
import { Box, Center, Heading, Spinner } from '@chakra-ui/react';
import CuratedListSmallCard from '../../components/CuratedListSmallCard';
import {
  fetchAllMintedCuratedLists,
  getAssetBasicInfo,
} from '../../services/HashlistsProtocolService';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const [curatedItems, setCuratedItems] = useState<any>([]); // todo any
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchCuratedLists = async () => {
      try {
        const addresses = await fetchAllMintedCuratedLists(4201);
        // const curatedLists = await Promise.all(
        //   addresses.map(async (address) => await getAssetBasicInfo(4201, address)) // replace 1 with your chainId
        // );
        // setCuratedItems(curatedLists);
      } catch (error) {
        console.error('Error fetching curated lists', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCuratedLists();
  }, []);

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
      <CuratedListSmallCard />
    </Box>
  );
}
