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
import { useRouter } from 'next/navigation';
import { getProfileBasicInfo } from '@/utils/universalProfile';

interface CuratedListSmallCardProps {
  item: ILSP8Asset;
}

export default function CuratedListSmallCard({
  item,
}: CuratedListSmallCardProps) {
  const router = useRouter();
  const currentNetwork = getNetwork(item.networkId as number);

  const [creatorName, setCreatorName] = useState<string>(
    formatAddress(item.creators[0])
  );
  const [creatorAvatar, setCreatorAvatar] = useState<string | null>();
  const hasUPSupport = currentNetwork.hasUPSupport;

  useEffect(() => {
    if (hasUPSupport) {
      getProfileBasicInfo(item.creators[0], currentNetwork.rpcUrl).then(
        profileData => {
          setCreatorName(profileData.upName || formatAddress(item.creators[0]));
          setCreatorAvatar(profileData.avatar || null);
        }
      );
    }
  });

  const extractImageUrl = (item: ILSP8Asset) => {
    const gatewayUrl = currentNetwork.ipfsGateway;
    const link =
      item.metadata?.images?.[0]?.[0]?.url.replace(
        'ipfs://',
        gatewayUrl + '/'
      ) || null;

    return link ? (
      <Image
        src={link}
        alt={item.name}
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

  const handleBoxClick = (networkId: number, address: string) => {
    router.push(`/curated-list/${networkId}/${address}/edit-entries`);
  };

  return (
    <Box
      key={item.address}
      maxW="sm"
      borderWidth="1px"
      borderRadius="lg"
      overflow="hidden"
      _hover={{ shadow: 'md', cursor: 'pointer' }}
      onClick={() => handleBoxClick(item.networkId as number, item.address)}
    >
      <Box p="6">
        <Stack spacing={3}>
          <Text
            fontSize="xl"
            fontWeight="bold"
            lineHeight="30px"
            color="hashlists.grey"
          >
            {item.name}
          </Text>
          <Flex>
            <HStack>
              <Text fontWeight="bold" color="hashlists.grey">
                By:
              </Text>
              {creatorAvatar ? (
                <Avatar src={creatorAvatar} height={'20px'} width={'20px'} />
              ) : null}
              <Link
                isExternal={true}
                href={`${currentNetwork.hashlistsProtocolAddress}address/${item.creators[0]}`}
              >
                <Text>{creatorName}</Text>
              </Link>
            </HStack>
          </Flex>
          <Flex>
            {item.metadata?.links && item.metadata?.links.length > 0 && (
              <Box mr="10px">🔗:</Box>
            )}

            {item.metadata?.links &&
              item.metadata?.links.length > 0 &&
              item.metadata?.links.map((link, index) => (
                <React.Fragment key={link.url}>
                  <Box fontWeight="bold" fontSize="md" color="hashlists.grey">
                    <Link href={link.url} target="_blank" rel="noreferrer">
                      {link.title}
                    </Link>
                  </Box>
                  {index < item.metadata!.links.length - 1 && (
                    <Text as="span" mx={2} color="hashlists.grey">
                      |
                    </Text>
                  )}
                </React.Fragment>
              ))}
          </Flex>
          {extractImageUrl(item)}
          <Box color="hashlists.grey">
            {item.metadata?.description &&
              truncateText(item.metadata?.description, 70)}
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
