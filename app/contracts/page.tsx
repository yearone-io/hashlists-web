import React from 'react';
import {
  Card,
  CardBody,
  Heading,
  HStack,
  Text,
  Image,
  SimpleGrid,
  Stack,
  Button,
  Flex,
  Box,
  Link as ChakraLink,
} from '@chakra-ui/react';
import { supportedNetworks } from '@/constants/supportedNetworks';
import { FaExternalLinkAlt } from 'react-icons/fa';

export default function Contracts() {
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
          View hashlists protocol contract deployments
        </Heading>
        {Object.keys(supportedNetworks).map((networkId: string) => {
          const network = supportedNetworks[networkId];
          return (
            <ChakraLink
              isExternal
              key={networkId}
              href={`${supportedNetworks[networkId].explorer}address/${supportedNetworks[networkId].hashlistsProtocolAddress}`}
            >
              <Button>
                <Flex
                  justifyContent="center"
                  alignItems="center"
                  gap={3}
                  flexDirection="row"
                  w="250px"
                >
                  <Box>{network.name}</Box>
                  <FaExternalLinkAlt />
                  <Image
                    src={supportedNetworks[networkId].icon}
                    alt={supportedNetworks[networkId].icon}
                    height={'30px'}
                  />
                </Flex>
              </Button>
            </ChakraLink>
          );
        })}
      </Flex>
    </Flex>
  );
}
