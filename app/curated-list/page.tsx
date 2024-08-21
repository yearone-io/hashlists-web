'use client';
import React from 'react';
import { Box, Heading } from '@chakra-ui/react';
import CuratedListSmallCard from '../../components/CuratedListSmallCard';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  return (
    <Box p="8">
      <Heading as="h1" mb="6">
        Latest
      </Heading>
      <CuratedListSmallCard />
    </Box>
  );
}
