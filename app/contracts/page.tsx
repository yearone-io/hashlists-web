import React from 'react';
import {
  Card,
  CardBody,
  Heading,
  HStack,
  Text,
  Image,
  SimpleGrid, VStack, Stack
} from "@chakra-ui/react";
import { supportedNetworks } from '@/constants/supportedNetworks';
import Link from 'next/link';

export default function Contracts() {
  return (
    <SimpleGrid margin={4} minChildWidth={'xs'} spacing="20px">
      {Object.keys(supportedNetworks).map(networkId => (
        <Link
          key={networkId}
          href={`${supportedNetworks[networkId].explorer}address/${supportedNetworks[networkId].hashlistsProtocolAddress}`}
        >
          <Card height={'md'}>
            <CardBody>
              <Image
                src={supportedNetworks[networkId].icon}
                alt={supportedNetworks[networkId].name}
                boxSize="xs"
              />
              <Stack mt={4} mb={4}  spacing='4'>
                <Heading size="md">{supportedNetworks[networkId].name}</Heading>
                <Text>
                  {supportedNetworks[networkId].hashlistsProtocolAddress}
                </Text>
              </Stack>
            </CardBody>
          </Card>
        </Link>
      ))}
    </SimpleGrid>
  );
}
