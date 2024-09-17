import {
  Avatar,
  Box,
  Flex,
  HStack,
  Image,
  Stack,
  Text,
  Link,
} from '@chakra-ui/react';
import React, { useEffect, useState } from 'react';
import { ILSP8Asset } from '@/types/lsp8Data';
import { formatAddress, getNetwork, truncateText } from '@/utils/utils';
import { getProfileBasicInfo } from '@/utils/universalProfile';
import NextLink from 'next/link';
import { LSP4DigitalAssetMetadata } from '@lukso/lsp-smart-contracts';

interface CuratedListSmallCardProps {
  asset: ILSP8Asset;
  chainId: number;
}

const CuratedListSmallCard = React.memo(
  ({ asset, chainId }: CuratedListSmallCardProps) => {
    const urlNetwork = getNetwork(chainId);

    const [creatorName, setCreatorName] = useState<string>(
      formatAddress(asset.creators[0])
    );
    const [creatorAvatar, setCreatorAvatar] = useState<string | null>();

    useEffect(() => {
      if (urlNetwork.hasUPSupport) {
        getProfileBasicInfo(chainId, asset.creators[0]).then(profileData => {
          setCreatorName(
            profileData.upName || formatAddress(asset.creators[0])
          );
          setCreatorAvatar(profileData.avatar || null);
        });
      }
    }, [chainId, asset.creators, urlNetwork]);

    if (!asset.metadata) {
      return null;
    }

    const { name, description, links } =
      asset.metadata as LSP4DigitalAssetMetadata;

    const extractImageUrl = (asset: ILSP8Asset) => {
      const currentNetwork = getNetwork(chainId);
      const gatewayUrl = currentNetwork.ipfsGateway;
      const link =
        asset.metadata?.images?.[0]?.[0]?.url.replace(
          'ipfs://',
          gatewayUrl + '/'
        ) || null;

      return link ? (
        <Image
          src={link}
          alt={name}
          objectFit="cover"
          height="200px"
          width="100%"
        />
      ) : (
        <Box
          height="200px"
          bg="gray.200"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Text color="gray.500">No Image Available</Text>
        </Box>
      );
    };

    return (
      <Link
        href={`/curated-lists/${asset.networkId}/${asset.address}`}
        _hover={{ textDecoration: 'none' }}
        as={NextLink}
        legacyBehavior={true}
      >
        <Box
          key={asset.address}
          maxW="sm"
          borderWidth="1px"
          borderRadius="lg"
          overflow="hidden"
          _hover={{ shadow: 'md', cursor: 'pointer' }}
        >
          <Box p="6">
            <Stack spacing={3}>
              <Text
                fontSize="xl"
                fontWeight="bold"
                lineHeight="30px"
                color="hashlists.grey"
              >
                {name}
              </Text>
              <Flex>
                <HStack>
                  <Text fontWeight="bold" color="hashlists.grey">
                    By:
                  </Text>
                  {creatorAvatar && (
                    <Avatar
                      src={creatorAvatar}
                      height={'20px'}
                      width={'20px'}
                    />
                  )}
                  <Link href={`/curators/${asset.creators[0]}/curated-lists`}>
                    {creatorName}
                  </Link>
                </HStack>
              </Flex>
              <Flex>
                {links && links.length > 0 && <Box mr="10px">🔗:</Box>}

                {links &&
                  links.length > 0 &&
                  links.map((link, index) => (
                    <React.Fragment key={link.url}>
                      <Box
                        fontWeight="bold"
                        fontSize="md"
                        color="hashlists.grey"
                      >
                        <Link href={link.url} target="_blank" rel="noreferrer">
                          {link.title}
                        </Link>
                      </Box>
                      {index < links.length - 1 && (
                        <Text as="span" mx={2} color="hashlists.grey">
                          |
                        </Text>
                      )}
                    </React.Fragment>
                  ))}
              </Flex>
              {extractImageUrl(asset)}
              <Box color="hashlists.grey">
                {description && truncateText(description, 70)}
              </Box>
            </Stack>
          </Box>
        </Box>
      </Link>
    );
  }
);

CuratedListSmallCard.displayName = 'CuratedListCard';
export default CuratedListSmallCard;
