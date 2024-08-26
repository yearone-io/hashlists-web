'use client';
import React, { use, useEffect, useState } from 'react';
import { Box, Center, Heading, Spinner } from '@chakra-ui/react';
import CuratedListSmallCard from '../../../components/CuratedListSmallCard';
import {
  fetchAllMintedCuratedLists,
  getAssetBasicInfo,
} from '../../../services/HashlistsProtocolService';
import { throttle } from 'lodash';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const [curatedListAddresses, setCuratedListAddresses] = useState<string[]>(
    []
  );
  const [curatedItems, setCuratedItems] = useState<any>([]); // todo any
  const [loading, setLoading] = useState<boolean>(true);
  const networkId = parseInt(params.networkId);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);

  useEffect(() => {
    if (!initialLoad) return; // Guard against duplicate runs

    const fetchCuratedLists = async () => {
      try {
        console.log(
          'fetching curated lists:',
          networkId,
          initialLoad,
          curatedItems
        );
        const addresses = await fetchAllMintedCuratedLists(networkId);
        console.log('all addresses', addresses);
        setCuratedListAddresses(addresses);
      } catch (error) {
        console.error('Error fetching curated lists', error);
      } finally {
        setLoading(false);
      }
    };

    /// note even with this there is a re-render problem
    fetchCuratedLists();
  }, [networkId, initialLoad, curatedItems]);

  useEffect(() => {
    if (curatedListAddresses.length === 0) return;

    const throttledGetAssetBasicInfo = throttle(
      async (address: string, network: number) => {
        return await getAssetBasicInfo(network, address);
      },
      200
    );

    const getListMetadata = throttle(
      async (addresses: string[], network: number) => {
        try {
          const items = [];

          for (let i = 0; i < addresses.length; i++) {
            try {
              if (items.find(item => item.address === addresses[i])) {
                continue; // use continue instead of return to continue iterating
              }
              const basicInfo = await throttledGetAssetBasicInfo(
                addresses[i],
                network
              );
              if (basicInfo) {
                items.push(basicInfo);
              }
            } catch (e) {
              console.log(e);
              return null;
            }
          }
          return items;
        } catch (e) {
          setInitialLoad(false);
          console.log(e);
          return null;
        }
      },
      200
    );

    // Define an async function inside the useEffect
    const fetchCuratedListEntities = async () => {
      const curatedListEntities = await getListMetadata(
        curatedListAddresses,
        networkId
      );
      setCuratedItems(curatedListEntities);
      setInitialLoad(false);
    };

    // Call the async function
    fetchCuratedListEntities();
  }, [curatedListAddresses, networkId]);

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
