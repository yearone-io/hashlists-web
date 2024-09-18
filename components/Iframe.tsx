// components/Iframe.tsx

import { useState } from 'react';
import { Box, Button, Text } from '@chakra-ui/react';

interface IframeProps {
  iframeUrl: string | null;
  onLoad: () => void;
  onError: () => void;
}

const Iframe = ({ iframeUrl, onLoad, onError }: IframeProps) => {
  const [loadError, setLoadError] = useState(false);

  const handleLoad = () => {
    setLoadError(false);
    onLoad();
  };

  const handleError = () => {
    setLoadError(true);
    onError();
  };

  return (
    <Box position="relative" w="100%" h="100%">
      <Box
        as="iframe"
        src={iframeUrl || ''}
        width="100%"
        height="100%"
        zIndex={1}
        border="none"
        allowFullScreen
        onLoad={handleLoad}
        onError={handleError}
      />
      {loadError && (
        <Box
          position="absolute"
          top="0"
          left="0"
          width="100%"
          height="100%"
          bg="gray.800"
          color="white"
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          zIndex={2}
        >
          <Text mb={4}>This content cannot be displayed here.</Text>
          <Button
            colorScheme="blue"
            onClick={() => window.open(iframeUrl || '', '_blank')}
          >
            Open in New Tab
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default Iframe;
