import React from 'react';
import { Text, VStack } from '@chakra-ui/react';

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
      <w3m-button />
    </VStack>
  );
};

export default SignInBox;
