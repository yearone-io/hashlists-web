'use client';
import React, { useEffect, useState } from 'react';
import {
  Center,
  Heading,
  Flex,
  Spinner,
  Button,
  Grid,
  Box,
  Text,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@chakra-ui/react';
import CuratedListSmallCard from '../../../components/CuratedListSmallCard';
import {
  fetchAllMintedCuratedLists,
  getAssetBasicInfo,
  getAssetsBasicInfoBatch,
} from '@/services/HashlistsProtocolService';
import { IInitialCuratedList } from '@/types/lsp8Data';
import { ILSP8Asset } from '@/types/lsp8Data';
import WalletNetworkSelectorButton from '@/components/AppNetworSelectorDropdown';
import { supportedNetworks } from '@/constants/supportedNetworks';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const [curatedListAddresses, setCuratedListAddresses] = useState<
    IInitialCuratedList[]
  >([]);
  const [curatedItems, setCuratedItems] = useState<ILSP8Asset[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>();
  const networkId = parseInt(params.networkId);
  const itemsPerLoad = 8;
  const [currentLoadIndex, setCurrentLoadIndex] = useState<number>(0);

  // Utility function to introduce a delay
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Initial Load - runs only once
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const listAddresses = (await fetchAllMintedCuratedLists(
          networkId
        )) as IInitialCuratedList[];
        console.log('All addresses', listAddresses);
        if (listAddresses.length === 0) {
          setLoading(false);
        }
        setCuratedListAddresses(
          listAddresses.map((list: IInitialCuratedList) => {
            return {
              mintedAssetAddress: list.mintedAssetAddress,
              networkId: list.networkId,
            };
          })
        );

        // Load the first items directly here
        const initialAddresses = listAddresses.slice(0, itemsPerLoad);
        // const initialItems = await Promise.all(
        //   initialAddresses.map(
        //     async (list: IInitialCuratedList, index: number) => {
        //       await delay(index * 200); // Delay each call by 200ms multiplied by its index
        //       const listBasicInfo = await getAssetBasicInfo(
        //         list.networkId,
        //         list.mintedAssetAddress
        //       );
        //       return listBasicInfo ? listBasicInfo : ({} as ILSP8Asset);
        //     }
        //   )
        // );

        await getAssetsBasicInfoBatch(
          networkId,
          supportedNetworks[networkId].hashlistsProtocolAddress,
          initialAddresses.map((list) => list.mintedAssetAddress)
        )
        


        // setCuratedItems((prevItems: ILSP8Asset[]) => {
        //   const newItems = [...prevItems, ...initialItems];
        //   // remove duplicate objects if address matches
        //   return newItems.filter(
        //     (item, index, self) =>
        //       index === self.findIndex(t => t.address === item.address)
        //   );
        // });
        // setCurrentLoadIndex(itemsPerLoad); // Update index after initial load
      } catch (error: any) {
        console.error('Error fetching curated lists', error);
        setError(error.message);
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
      currentAddresses.map(async (asset, index) => {
        await delay(index * 200); // Delay each call by 200ms multiplied by its index
        const listBasicInfo = await getAssetBasicInfo(
          asset.networkId,
          asset.mintedAssetAddress
        );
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

  const displayGrid = () => {
    if (!loading && curatedListAddresses.length === 0) {
      return (
        <Box p="8">
          <Center>
            <Box fontSize="xl">No curated lists found.</Box>
          </Center>
        </Box>
      );
    } else {
      return (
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
      );
    }
  };

  if (loading) {
    return (
      <>
        <Center>
          <Spinner size="xl" />
        </Center>
      </>
    );
  }

  if (error) {
    return (
      <Box p="8">
        <Center>
          <Text color={'red'}>Error: {error}</Text>
        </Center>
      </Box>
    );
  }

  return (
    <>
      <Breadcrumb
        separator="/"
        color={'hashlists.orange'}
        fontFamily={'Tomorrow'}
        fontWeight={600}
      >
        <BreadcrumbItem>
          <BreadcrumbLink href="/">#</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <Flex
            as={Flex}
            flexDir={'row'}
            w={'100%'}
            gap={2}
            alignItems={'center'}
          >
            <WalletNetworkSelectorButton
              currentNetwork={parseInt(params.networkId)}
              urlTemplate={(networkId: number): string =>
                `/curated-lists/${networkId}`
              }
            />
            <Box>Curations</Box>
          </Flex>
        </BreadcrumbItem>
      </Breadcrumb>

      {displayGrid()}
      {currentLoadIndex < curatedListAddresses.length && (
        <Center>
          <Button onClick={loadMoreItems} mt="4">
            Load More
          </Button>
        </Center>
      )}
    </>
  );
}
