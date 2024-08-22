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
  const networkId = parseInt(params.networkId);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);

  useEffect(() => {
    if (!initialLoad) return; // Guard against duplicate runs

    const fetchCuratedLists = async () => {
      try {
        const addresses = await fetchAllMintedCuratedLists(networkId);
        console.log('all addresses', addresses);

        // const throttledGetAssetBasicInfo = throttle(async (address: string) => {
        //   try {
        //     return await getAssetBasicInfo(networkId, address);
        //   } catch (e) {
        //     console.log(e);
        //     return null;
        //   }
        // }, 200);

        for (let i = 0; i < addresses.length; i++) {
          try {
            if (curatedItems.find(item => item.address === addresses[i])) {
              return;
            }
            const basicInfo = await getAssetBasicInfo(networkId, addresses[i]);
            if (basicInfo) {
              curatedItems.push(basicInfo);
            }
          } catch (e) {
            console.log(e);
            return null;
          }
        }

        // const promises = addresses.map(address => throttledGetAssetBasicInfo(address));
        // let curatedLists = await Promise.all(promises);
        // curatedLists = curatedLists.filter(list => list !== null);
        // setCuratedItems(curatedLists);
      } catch (error) {
        console.error('Error fetching curated lists', error);
      } finally {
        setLoading(false);
      }
    };

    setInitialLoad(false); // Update state to avoid rerun
    /// note even with this there is a re-render problem
    fetchCuratedLists();
  }, [networkId, initialLoad]);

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
