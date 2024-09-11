import React, { useEffect, useState, useMemo } from 'react';
import {
  Avatar,
  Badge,
  Box,
  Flex,
  HStack,
  Image,
  Link,
  Stack,
  Text,
} from '@chakra-ui/react';
import { ILSP8Asset, ILSP8Metadata } from '@/types/lsp8Data';
import { formatAddress, getNetwork } from '@/utils/utils';
import { getProfileBasicInfo } from '@/utils/universalProfile';

interface AssetCardProps {
  asset: ILSP8Asset;
  chainId: number;
}

export default function CuratedListCard({ asset, chainId }: AssetCardProps) {
  const urlNetwork = useMemo(() => getNetwork(chainId), [chainId]);

  // Memoize the creator's address to avoid unnecessary re-renders
  const creatorAddress = useMemo(() => asset.creators[0], [asset.creators]);

  const [creatorName, setCreatorName] = useState<string>(formatAddress(creatorAddress));
  const [creatorAvatar, setCreatorAvatar] = useState<string | null>(null);

  useEffect(() => {
    if (urlNetwork.hasUPSupport) {
      getProfileBasicInfo(chainId, creatorAddress).then(profileData => {
        setCreatorName(profileData.upName || formatAddress(creatorAddress));
        setCreatorAvatar(profileData.avatar || null);
      });
    }
  }, [chainId, creatorAddress, urlNetwork]);

  const metadata = useMemo(() => asset.metadata as ILSP8Metadata, [asset.metadata]);

  if (!metadata) {
    return null;
  }

  const { name, description, images, links, attributes } = metadata;

  return (
    <Box
      border="1px"
      borderColor="hashlists.grey"
      borderRadius="md"
      p={4}
      bg="white"
      boxShadow="sm"
    >
      <Flex direction={['column', 'column', 'row']} alignItems="center">
        {images.length > 0 && images[0].length > 0 && (
          <Image
            src={images[0][0].url.replace(
              'ipfs://',
              urlNetwork.ipfsGateway + '/'
            )}
            alt={name}
            borderRadius="full"
            boxSize={['60px', '80px']}
            objectFit="cover"
            border="1px solid var(--chakra-colors-hashlists-grey)"
            mb={[4, 4, 0]}
            mr={[0, 0, 4]}
          />
        )}
        <Stack spacing={2} flex={1} mb={[4, 4, 0]}>
          <Text
            fontWeight="bold"
            fontSize={['md', 'lg']}
            color={'hashlists.grey'}
          >
            {name}, ${asset.symbol}
          </Text>
          <HStack fontSize={['xs', 'sm']} color={'hashlists.grey'}>
            <Text>
              <strong>By:</strong>{' '}
            </Text>
            {creatorAvatar && (
              <Avatar src={creatorAvatar} height={'20px'} width={'20px'} />
            )}
            <Link href={`/curators/${creatorAddress}/curated-lists`}>
              {creatorName}
            </Link>
          </HStack>
          <HStack spacing={2} wrap="wrap">
            {links.length > 0 && <Box mr="10px">🔗:</Box>}
            {links.map((link, index) => (
              <React.Fragment key={link.url}>
                <Link href={link.url} isExternal>
                  {link.title}
                </Link>
                {index < links.length - 1 && <Text as="span">|</Text>}
              </React.Fragment>
            ))}
          </HStack>
          <HStack spacing={2} mt={2} wrap="wrap">
            {attributes.map((attr, index) => (
              <Badge key={index} colorScheme="orange">
                {attr}
              </Badge>
            ))}
          </HStack>
        </Stack>
        <Stack flex={1}>
          <Text fontSize={['xs', 'sm']} color={'hashlists.grey'}>
            {description}
          </Text>
        </Stack>
      </Flex>
    </Box>
  );
}
