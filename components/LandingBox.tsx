'use client';
import React from 'react';
import { Button, Flex, Image, keyframes, Text, VStack } from '@chakra-ui/react';
import Link from 'next/link';

const flowingGradient = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const LandingBox = () => {
  return (
    <Flex
      minHeight={'inherit'}
      alignItems={'center'}
      justifyContent={'center'}
      w={'100%'}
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
            <Text
              as="span"
              fontSize={{
                base: '2xl',
                sm: '3xl',
                md: '4xl',
              }}
            >
              hashlists v1
            </Text>
          </Flex>
        </Text>
        <Text
          lineHeight="34px"
          fontSize={{
            base: 'lg',
            sm: 'xl',
            md: '2xl',
          }}
          color="hashlists.grey"
          fontFamily="Montserrat"
          fontWeight={500}
          align="center"
        >
          Illuminate the chain
          <br />
          through curation
        </Text>
        <Flex gap={4} mt="30px">
          <Link href={'/curated-lists/create'}>
            <Button
              color={'hashlists.grey'}
              borderRadius="10px"
              border="1px solid var(--chakra-colors-hashlists-grey)"
              fontFamily={'Montserrat'}
              fontWeight={500}
              backgroundColor={'hashlists.yellow'}
            >
              Curate
            </Button>
          </Link>
          <Link href={`/curated-lists`}>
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
          <Link href={`/hash-surfer`}>
            <Button
              bgGradient="linear(to-r, red.400, orange.400, yellow.400, green.400, blue.400, purple.400)"
              backgroundSize="300% 300%"
              animation={`${flowingGradient} 2s ease infinite`}
              backgroundClip="border-box" // Apply background color to the entire button, not just text
              color="white"
              _hover={{
                bgGradient:
                  'linear(to-r, red.400, orange.400, yellow.400, green.400, blue.400, purple.400)',
                backgroundSize: '400% 400%', // Enhance the animation on hover if you want
              }}
              _focus={{ outline: 'none' }}
              fontFamily={'Montserrat'}
              borderRadius="10px"
              border="1px solid var(--chakra-colors-hashlists-grey)"
            >
              Hash Surf
            </Button>
          </Link>
        </Flex>
      </VStack>
    </Flex>
  );
};

export default LandingBox;
