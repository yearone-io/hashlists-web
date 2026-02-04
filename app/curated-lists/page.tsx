'use client';
import React from 'react';
import {
  Button,
  Image,
  Heading,
  Flex,
  Box,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
} from '@chakra-ui/react';
import { supportedNetworks } from '@/constants/supportedNetworks';
import { getSelectableNetworks } from '@/utils/utils';
import Link from 'next/link';
import { useMemo, useState, useEffect } from 'react';

export default function CuratedList() {
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored =
        window.localStorage.getItem('hashlists_show_advanced_networks') ===
        'true';
      setShowAdvanced(stored);
    }
  }, []);

  const networks = useMemo(
    () => getSelectableNetworks(showAdvanced),
    [showAdvanced]
  );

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
          <BreadcrumbLink href="">Curations</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Flex justifyContent="center" mb={4}>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            const next = !showAdvanced;
            setShowAdvanced(next);
            if (typeof window !== 'undefined') {
              window.localStorage.setItem(
                'hashlists_show_advanced_networks',
                next ? 'true' : 'false'
              );
            }
          }}
        >
          {showAdvanced ? 'Hide advanced networks' : 'Show advanced networks'}
        </Button>
      </Flex>
      <Flex
        display="flex"
        w={'100%'}
        flexDirection={'row'}
        flexWrap={'wrap'}
        gap={16}
        justifyContent="center"
        alignItems="center"
      >
        <Flex
          justifyContent="center"
          alignItems="center"
          flexDir={'column'}
          w={'100%'}
          maxWidth="250px"
          gap={3}
        >
          <Heading
            fontSize={'lg'}
            fontWeight={600}
            fontFamily={'Tomorrow'}
            color={'#053241'}
          >
            View curated lists on
          </Heading>
          {networks.map(([networkId, network]) => {
            return (
              <Link key={networkId} href={`/curated-lists/${networkId}`}>
                <Button>
                  <Flex
                    justifyContent="center"
                    alignItems="center"
                    gap={3}
                    flexDirection="row"
                    w="200px"
                  >
                    <Box>{network.name}</Box>
                    <Image
                      src={supportedNetworks[networkId].icon}
                      alt={supportedNetworks[networkId].icon}
                      height={'30px'}
                    />
                  </Flex>
                </Button>
              </Link>
            );
          })}
        </Flex>
      </Flex>
    </>
  );
}
