import React from 'react';
import {
  Box,
  Button,
  Flex,
  HStack,
  IconButton,
  Image,
  Link,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
  Tooltip,
  VStack,
  useBreakpointValue,
  Alert,
  AlertIcon,
  AlertTitle,
} from '@chakra-ui/react';
import { ChevronDownIcon, ExternalLinkIcon, InfoIcon } from '@chakra-ui/icons';

// Define the types for the profile data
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

interface LSP3ProfileData {
  name: string;
  description: string;
  links: LinkObject[];
  profileImage: ImageObject[];
  backgroundImage: ImageObject[];
  address: string;
}

interface LSP3ProfileViewerProps {
  data: LSP3ProfileData;
  address: string;
  isMetadataTampered?: boolean;
  isImageTampered?: boolean;
}

const LSP3ProfileViewer: React.FC<LSP3ProfileViewerProps> = ({
  data,
  address,
  isMetadataTampered = false,
  isImageTampered = false,
}) => {
  const { name, description, links, profileImage, backgroundImage } = data;

  const ipfsToGatewayUrl = (ipfsUrl: string): string => {
    return ipfsUrl.replace(
      'ipfs://',
      'https://api.universalprofile.cloud/ipfs/'
    );
  };

  // Extract the first 4 non-0x characters from the address
  const addressSuffix = address.slice(2, 6);

  const bgImage =
    backgroundImage && backgroundImage.length
      ? ipfsToGatewayUrl(backgroundImage[0].url)
      : '';
  const profileImg =
    profileImage && profileImage.length
      ? ipfsToGatewayUrl(profileImage[0].url)
      : '';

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

      {/* Profile Image */}
      {profileImg && (
        <Image
          borderRadius="full"
          boxSize="80px"
          src={profileImg}
          alt={name}
          border="4px solid white"
          mt="-40px"
          mx="auto"
          zIndex={1}
          objectFit={'cover'}
        />
      )}

      {/* Warning if tampering is detected */}
      {(isMetadataTampered || isImageTampered) && (
        <Box color={'red'} fontSize={'sm'} fontWeight={'bold'}>
          {isMetadataTampered && 'Metadata does not pass verification!'}
          {isImageTampered && 'Images do not pass verification!'}
        </Box>
      )}

      {/* Profile Name and Info */}
      <Flex
        flexDirection={'row'}
        justifyContent={'center'}
        alignItems={'center'}
        gap={2}
        py={2}
      >
        <Text fontSize="sm" fontWeight="bold">
          @{name}#{addressSuffix}
        </Text>

        {/* Info Icon with Description Tooltip */}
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
              aria-label="Profile Description"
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
              aria-label="Profile Links"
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

      {/* Label for Profile */}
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
        Profile
      </Box>
    </Box>
  );
};

export default LSP3ProfileViewer;
