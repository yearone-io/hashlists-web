import React from 'react';
import {
  Box,
  Image,
  Text,
  VStack,
  Link,
  IconButton,
  Tooltip,
  HStack,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Button,
  Flex,
} from '@chakra-ui/react';
import { InfoIcon, ExternalLinkIcon, ChevronDownIcon } from '@chakra-ui/icons';

// Define the types for the digital asset metadata
interface Verification {
  method: string;
  data: string;
}

interface ImageObject {
  width: number;
  height: number;
  verification: Verification;
  url: string;
}

interface LinkObject {
  title: string;
  url: string;
}

interface LSP4Metadata {
  name: string;
  description: string;
  links: LinkObject[];
  images: ImageObject[][];
  icon: ImageObject[];
}

interface LSP4DigitalAssetViewerProps {
  data: LSP4Metadata;
  address: string;
  tokenName: string;
  ipfsGateway: string;
  isMetadataTampered?: boolean;
  isImageTampered?: boolean;
}

const LSP4DigitalAssetViewer: React.FC<LSP4DigitalAssetViewerProps> = ({
  data,
  tokenName,
  ipfsGateway,
  isMetadataTampered = false,
  isImageTampered = false,
}) => {
  let name, description, links, images, icon;
  try {
    ({ name, description, links, images, icon } = data);
  } catch (error) {
    console.error('Error parsing metadata', error);
    return <Box>Error parsing metadata</Box>;
  }

  const ipfsToGatewayUrl = (ipfsUrl: string): string => {
    return ipfsUrl.replace('ipfs://', ipfsGateway);
  };

  const bgImage =
    images && images.length && images[0] && images[0].length
      ? ipfsToGatewayUrl(images[0][0].url)
      : '';
  const iconImage = icon && icon.length ? ipfsToGatewayUrl(icon[0].url) : '';
  return (
    <Box
      maxW="xs"
      mx="auto"
      borderRadius="lg"
      bg="white"
      boxShadow="lg"
      position="relative"
      textAlign="center"
    >
      {/* Background Image */}
      <Box
        bgImage={bgImage}
        bgSize="cover"
        bgPosition="center"
        height="100px"
        borderTopRadius="lg"
      />

      {/* Digital Asset Icon */}
      {iconImage && (
        <Image
          borderRadius="full"
          boxSize="80px"
          src={iconImage}
          alt={name ? name : tokenName}
          border="4px solid white"
          mt="-40px"
          mx="auto"
          zIndex={1}
          objectFit={'cover'}
        />
      )}
      {(isMetadataTampered || isImageTampered) && (
        <Box color={'red'} fontSize={'sm'} fontWeight={'bold'}>
          {isMetadataTampered && 'Metadata does not pass verification!'}
          {isImageTampered && 'Images do not pass verification!'}
        </Box>
      )}

      {/* Asset Name */}
      <Flex
        flexDirection={'row'}
        justifyContent={'center'}
        alignItems={'center'}
        gap={2}
        py={2}
      >
        <Text fontSize="sm" fontWeight="bold">
          {name ? name : tokenName}
        </Text>

        {/* Info Icon with Description Tooltip (Light Mode) */}
        {description && (
          <Tooltip
            label={description}
            fontSize="md"
            placement="top"
            hasArrow
            bg="white"
            color="black"
            boxShadow="md"
          >
            <IconButton
              aria-label="Asset Description"
              icon={<InfoIcon />}
              size="sm"
              variant="ghost"
            />
          </Tooltip>
        )}

        {/* Links Icon with Menu */}
        {links && !!links.length && (
          <Menu>
            <MenuButton
              as={Button}
              rightIcon={<ChevronDownIcon />}
              size="sm"
              variant="ghost"
              aria-label="Asset Links"
            >
              <ExternalLinkIcon />
            </MenuButton>
            <MenuList>
              {links.map((link, index) => (
                <MenuItem key={index}>
                  <Link href={link.url} isExternal>
                    <HStack>
                      <Text>{link.title}</Text>
                      <ExternalLinkIcon />
                    </HStack>
                  </Link>
                </MenuItem>
              ))}
            </MenuList>
          </Menu>
        )}
      </Flex>
      <Box
        position="absolute"
        top="10px"
        right="10px"
        bg="gray.100"
        px={2}
        py={1}
        borderRadius="md"
        fontSize={'xx-small'}
        fontWeight="bold"
        color="gray.600"
      >
        Digital Asset
      </Box>
    </Box>
  );
};

export default LSP4DigitalAssetViewer;
