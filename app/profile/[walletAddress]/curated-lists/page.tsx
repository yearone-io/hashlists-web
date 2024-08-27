'use client';
import { Flex } from '@chakra-ui/react';
import React from 'react';

export default function Page({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  return (
    <Flex
      display="flex"
      w={'100%'}
      py={6}
      px={'50px'}
      flexDirection={'column'}
      flexWrap={'wrap'}
      gap={16}
    ></Flex>
  );
}
