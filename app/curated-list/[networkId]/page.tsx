'use client';
import React, { use, useEffect, useState } from 'react';
import { Box, Center, Heading, Spinner } from '@chakra-ui/react';
import CuratedListSmallCard from '../../../components/CuratedListSmallCard';
import {
  fetchAllMintedCuratedLists,
  getAssetBasicInfo,
} from '../../../services/HashlistsProtocolService';
import throttle from 'lodash/throttle';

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
        const addresses = await fetchAllMintedCuratedLists(4201); // todo from url
        console.log('addresses', addresses);
        // todo we need to throttle this so we are not making too many requests at once
        const throttledGetAssetBasicInfo = throttle(async (address: string) => {
          try {
            return await getAssetBasicInfo(4201, address);
          } catch (e) {
            console.log(e);
            return null;
          }
        }, 200);

        let curatedLists = await Promise.all(
          addresses.map(
            async address => await throttledGetAssetBasicInfo(address)
          )
        );
        // remove null values
        curatedLists = curatedLists.filter(list => (list ? true : false));
        console.log('curatedLists', curatedLists);

        setCuratedItems(curatedLists);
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
      <CuratedListSmallCard curatedItems={curatedItems} />
    </Box>
  );
}
