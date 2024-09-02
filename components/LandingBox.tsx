'use client';
import React from 'react';
import { Button, Flex, Image, Text, VStack } from '@chakra-ui/react';
import { useWeb3ModalAccount } from '@web3modal/ethers/react';
import Link from 'next/link';
import { supportedNetworks } from '@/constants/supportedNetworks';

const LandingBox = () => {
  const { chainId } = useWeb3ModalAccount();

  return (
    <Flex
      height="calc(100vh - 200px)"
      justifyContent="center"
      alignItems="center"
    >
      <VStack textAlign="center" spacing={0}>
        <Text
          as="h1"
          fontFamily={'Tomorrow'}
          fontSize="5xl"
          fontWeight="500"
          color="hashlists.grey"
        >
          <Flex align="center" justify="center">
            <Text as="span" mr={2}>
              <Image
                src="/logo.svg"
                alt="Hashlists logo"
                height={'100px'}
                width={'120px'}
              />
            </Text>
            <Text as="span">hashlists v1</Text>
          </Flex>
        </Text>
        <Text
          lineHeight="34px"
          fontSize="xl"
          color="hashlists.grey"
          fontFamily="Montserrat"
          fontWeight={500}
          align="center"
        >
          Illuminate the chain
          <br />
          through curation
        </Text>
        <Flex gap={6} mt="30px">
          <Link
            href={`/curated-list/${chainId && !!supportedNetworks[Number(chainId)] ? chainId + '/' : ''}create`}
          >
            <Button
              color={'hashlists.grey'}
              borderRadius="10px"
              border="1px solid var(--chakra-colors-hashlists-grey)"
              fontFamily={'Montserrat'}
              fontWeight={500}
              backgroundColor={'hashlists.yellow'}
            >
              Create Curation
            </Button>
          </Link>
          <Link
            href={`/curated-list/${chainId && !!supportedNetworks[Number(chainId)] ? chainId : ''}`}
          >
            <Button
              backgroundColor={'#2C5765'}
              color={'white'}
              borderRadius="10px"
              border="1px solid var(--chakra-colors-hashlists-grey)"
              fontFamily={'Montserrat'}
              fontWeight={500}
            >
              Discover Lists
            </Button>
          </Link>
        </Flex>
      </VStack>
    </Flex>
  );
};

export default LandingBox;
