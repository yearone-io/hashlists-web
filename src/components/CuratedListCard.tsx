import React from 'react';
import {
  Box,
  Flex,
  Image,
  Text,
  Link,
  Badge,
  HStack,
  Stack,
  Icon,
} from '@chakra-ui/react';
import { ExternalLinkIcon } from '@chakra-ui/icons';
import { getNetwork } from '@/pages/utils';
import { ILSP8Asset } from '@/types/lsp8Data';
import { formatAddress } from '@/utils/utils';

interface AssetCardProps {
  asset: ILSP8Asset;
  chainId: number;
}

const CuratedListCard: React.FC<AssetCardProps> = ({ asset, chainId }) => {
  const urlNetwork = getNetwork(chainId);
  const { name, description, links, images, attributes } = asset.metadata;

  return (
    <Box
      border="1px"
      borderColor="#053241"
      borderRadius="md"
      p={4}
      display="flex"
      alignItems="center"
      bg="white"
      boxShadow="sm"
    >
      <Image
        src={images[0].url.replace('ipfs://', urlNetwork.ipfsGateway + '/')}
        alt={name}
        borderRadius="full"
        boxSize="60px"
        objectFit="cover"
        border="1px solid #053241"
        mr={4}
      />
      <Stack spacing={2} flex={1}>
        <Text fontWeight="bold" fontSize="lg">
          {name}, ${asset.symbol}
        </Text>
        <Text fontSize="sm" color="gray.600">
          By: {formatAddress(asset.creators[0])}
        </Text>
        <HStack spacing={2}>
          {links.map((link) => (
            <Link key={link.url} href={link.url} isExternal>
              {link.title === 'X' ? (
                <Icon as={ExternalLinkIcon} w={4} h={4} />
              ) : (
                link.title
              )}
            </Link>
          ))}
        </HStack>
        <HStack spacing={2} mt={2}>
          {attributes.map((attr, index) => (
            <Badge key={index} colorScheme="orange">
              {attr}
            </Badge>
          ))}
        </HStack>
      </Stack>
      <Stack flex={4}>
        <Text fontSize="sm" color="gray.600">
          {description}
        </Text>
      </Stack>
    </Box>
  );
};

export default CuratedListCard;
