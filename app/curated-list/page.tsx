'use client';
import React from 'react';
import {
  Card,
  Button,
  Image,
  Heading,
  SimpleGrid,
  Flex,
  Box,
} from '@chakra-ui/react';
import { supportedNetworks } from '@/constants/supportedNetworks';
import Link from 'next/link';

export default function CuratedList() {
  return (
    <Flex
      display="flex"
      w={'100%'}
      py={6}
      px={'50px'}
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
            <Link key={networkId} href={`/curated-list/${networkId}`}>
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
  );
}
