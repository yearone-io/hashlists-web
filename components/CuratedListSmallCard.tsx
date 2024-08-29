import { Badge, Box, Flex, Grid, Image, Stack, Text } from '@chakra-ui/react';
import React from 'react';
import { ILSP8Asset } from '../types/lsp8Data';
import { formatAddress, getNetwork, truncateText } from '@/utils/utils';
import { useRouter } from 'next/navigation';

interface CuratedListSmallCardProps {
  curatedItems: ILSP8Asset[];
  networkId: number;
}

export const CuratedListSmallCard: React.FC<CuratedListSmallCardProps> = ({
  curatedItems,
  networkId,
}) => {
  const router = useRouter();
  const currentNetwork = getNetwork(networkId);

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
    <Grid
      templateColumns={{
        base: '1fr',
        sm: 'repeat(2, 1fr)',
        md: 'repeat(3, 1fr)',
        lg: 'repeat(4, 1fr)',
      }}
      gap={6}
    >
      {curatedItems.map(item => (
        <Box
          key={item.address}
          maxW="sm"
          border="1px solid var(--chakra-colors-hashlists-grey)"
          borderRadius="lg"
          overflow="hidden"
          _hover={{ shadow: 'md', cursor: 'pointer' }}
          onClick={() => handleBoxClick(networkId, item.address)}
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
                <Text fontWeight="bold" mr="10px" color="hashlists.grey">
                  By:
                </Text>
                {item.creators.length > 0 &&
                  item.creators.map(creator => (
                    <Text key={creator}>{formatAddress(creator)}</Text>
                  ))}
              </Flex>
              <Flex>
                <Box mr="10px">🔗:</Box>

                {item.metadata?.links &&
                  item.metadata?.links.length > 0 &&
                  item.metadata?.links.map(link => (
                    <Box
                      key={link.url}
                      fontWeight="bold"
                      fontSize="md"
                      color="hashlists.grey"
                    >
                      <a href={link.url} target="_blank" rel="noreferrer">
                        {link.title}
                      </a>
                    </Box>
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
      ))}
    </Grid>
  );
};

export default CuratedListSmallCard;
