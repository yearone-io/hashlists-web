// components/Iframe.tsx

import { Box } from '@chakra-ui/react';

interface IframeProps {
  iframeUrl: string | null;
  onError: () => void;
}

const Iframe = ({ iframeUrl, onError }: IframeProps) => {
  return (
    <Box
      as="iframe"
      src={iframeUrl || ''}
      width="100%"
      height="100%"
      zIndex={1}
      border="none"
      allowFullScreen
      onError={onError}
    />
  );
};

export default Iframe;
