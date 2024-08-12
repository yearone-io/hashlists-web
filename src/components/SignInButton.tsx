import React from 'react';
import { Box, Button, Flex, Image } from '@chakra-ui/react';
import { useEthereum } from '@/contexts/EthereumContext';

const SignInButton: React.FC = () => {
  const { connect } = useEthereum();


  return (
        <Button
        onClick={connect}
        backgroundColor={'hashlists.yellow'}
        color={'hashlists.grey'}
        borderRadius="10px"
        border="1px solid #053241"
        fontFamily={'Montserrat'}
        fontWeight={500}
      >
        Sign in
      </Button>
  );
};

export default SignInButton;