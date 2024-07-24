import React from 'react';
import { Text, VStack } from '@chakra-ui/react';
import ConnectButton from './ConnectButton';

const SignInBox = ({ boxText }: { boxText: string }) => {
  return (
    <VStack
      spacing={4}
      p={5}
      boxShadow="md"
      borderRadius="lg"
      width="100%"
      mx="auto"
      my={8}
      textAlign="center"
      padding="20px"
    >
      <Text
        fontSize="lg"
        fontWeight="700"
        size="16px"
        lineHeight="19px"
        fontFamily={'Tomorrow'}
      >
        {boxText}
      </Text>
      <ConnectButton />
    </VStack>
  );
};

export default SignInBox;
