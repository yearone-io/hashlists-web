'use client';
import React, { useEffect, useState } from 'react';
import { VStack, Text, Button, Flex, Image, useToast } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';
import { useWeb3ModalAccount } from '@web3modal/ethers/react';

const LandingBox = () => {
  const router = useRouter();
  const [isCreationDisabled, setIsCreationDisabled] = useState(false);
  const { chainId } = useWeb3ModalAccount();
  const toast = useToast();

  useEffect(() => {
    setIsCreationDisabled(!chainId);
  }, [chainId]);

  const handleClick = () => {
    if (isCreationDisabled) {
      toast({
        title: 'Please sign in with your wallet',
        description:
          "You'll need to sign in with your wallet to create a curated list",
        status: 'warning',
        duration: 9000,
        isClosable: true,
      });
    } else {
      router.push(`/curated-list/${chainId}/create`);
    }
  };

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
          <Button
            backgroundColor={'hashlists.yellow'}
            color={'hashlists.grey'}
            borderRadius="10px"
            border="1px solid var(--chakra-colors-hashlists-grey)"
            fontFamily={'Montserrat'}
            fontWeight={500}
            onClick={handleClick}
          >
            Create Curation
          </Button>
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
        </Flex>
      </VStack>
    </Flex>
  );
};

export default LandingBox;
