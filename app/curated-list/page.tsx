'use client';
import React from 'react';
import { Card, CardBody, Image, Heading, SimpleGrid } from '@chakra-ui/react';
import { supportedNetworks } from '@/constants/supportedNetworks';
import Link from 'next/link';

export default function CuratedList() {
  return (
    <SimpleGrid margin={4} minChildWidth={'xs'} spacing="20px">
      {Object.keys(supportedNetworks).map(networkId => (
        <Link key={networkId} href={`/curated-list/${networkId}`}>
          <Card height={'md'}>
            <CardBody>
              <Image
                src={supportedNetworks[networkId].icon}
                alt={supportedNetworks[networkId].name}
                boxSize="xs"
              />
              <Heading size="md">{supportedNetworks[networkId].name}</Heading>
            </CardBody>
          </Card>
        </Link>
      ))}
    </SimpleGrid>
  );
}
