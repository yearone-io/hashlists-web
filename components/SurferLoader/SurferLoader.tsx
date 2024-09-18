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
      <Flex
        className="surf-loader-container"
        flexDirection={'column'}
        justifyContent={'center'}
        alignItems={'center'}
      >
        <Box className="surfer-loader" zIndex={3}>
          🏄
        </Box>
        <Box
          className="wave-loader"
          fontSize="3xl"
          fontFamily={'Tomorrow'}
          letterSpacing={'2px'}
          fontWeight={700}
          ml={'20px'}
          mt={'-45px'}
          color="#ff69b4"
          zIndex={2}
        >
          ####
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
    </Flex>
  );
};

export default SurferLoader;
