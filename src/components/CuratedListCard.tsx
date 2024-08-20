import React from 'react';
import { Badge, Box, HStack, Image, Link, Stack, Text } from '@chakra-ui/react';
import { ILSP8Asset } from '@/types/lsp8Data';
import { formatAddress, getNetwork } from '@/utils/utils';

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
      borderColor="hashlists.grey"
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
        boxSize="80px"
        objectFit="cover"
        border="1px solid var(--chakra-colors-hashlists-grey)"
        mr={4}
      />
      <Stack spacing={2} flex={1}>
        <Text fontWeight="bold" fontSize="lg" color={'hashlists.grey'}>
          {name}, ${asset.symbol}
        </Text>
        <Text fontSize="sm" color={'hashlists.grey'}>
          <strong>By:</strong> {formatAddress(asset.creators[0])}
        </Text>
        <HStack spacing={2}>
          {links.map((link, index) => (
            <Link key={link.url} href={link.url} isExternal>
              {index > 0 && ' | '}
              {link.title}
              {index === links.length - 1 && links.length > 1 && ' | '}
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
        <Text fontSize="sm" color={'hashlists.grey'}>
          {description}
        </Text>
      </Stack>
    </Box>
  );
};

export default CuratedListCard;
