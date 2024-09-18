import React from 'react';
import { Box, Flex } from '@chakra-ui/react';
import './SurferLoader.css';

const SurferLoader: React.FC = () => {
  return (
    <Flex
      flexDirection={'column'}
      w={'100%'}
      height={'calc(100vh - 230px)'}
      justifyContent={'center'}
      alignItems={'center'}
    >
      <Box className="surfer-loader">🏄‍♂️</Box>
      <Box
        className="wave-loader"
        fontSize="2xl"
        fontFamily={'Tomorrow'}
        fontWeight="bold"
        mt={'-30px'}
        ml={'20px'}
      >
        🌊 🌊 🌊 🌊
      </Box>
      <Box
        ml={4}
        fontSize="lg"
        fontFamily={'Tomorrow'}
        fontWeight="bold"
        color="#ff69b4" // Pinkish text color
      >
        Loading...
      </Box>
    </Flex>
  );
};

export default SurferLoader;
