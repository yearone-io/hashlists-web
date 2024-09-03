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
import Link from 'next/link';

export default function CuratedList() {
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
          {Object.keys(supportedNetworks).map((networkId: string) => {
            const network = supportedNetworks[networkId];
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
