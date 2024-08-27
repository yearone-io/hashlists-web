import { Badge, Box, Flex, Grid, Image, Stack, Text } from '@chakra-ui/react';
import React from 'react';
import { ILSP8Asset } from '../types/lsp8Data';
import { getNetwork } from '@/utils/utils';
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

  const extractIconUrl = (item: ILSP8Asset) => {
    const gatewayUrl = currentNetwork.ipfsGateway;
    const link =
      item.metadata?.icons?.[0]?.url.replace('ipfs://', gatewayUrl + '/') ||
      null;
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
        <Text color="gray.500">No Icon Available</Text>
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
          borderWidth="1px"
          borderRadius="lg"
          overflow="hidden"
          _hover={{ shadow: 'md', cursor: 'pointer' }}
          onClick={() => handleBoxClick(networkId, item.address)}
        >
          {extractIconUrl(item)}
          {extractImageUrl(item)}
          <Box p="6">
            <Stack spacing={3}>
              <Text fontSize="xl" fontWeight="bold">
                {item.name}
              </Text>

              <Flex alignItems="center">
                <Badge colorScheme="teal" mr={2}>
                  {item.symbol}
                </Badge>
              </Flex>
              <Box>
                <Text fontWeight="medium">Creators:</Text>
                {item.creators.length > 0 ? (
                  item.creators.map(creator => (
                    <Text key={creator} color="gray.600">
                      {creator}
                    </Text>
                  ))
                ) : (
                  <Text color="gray.500">No creators listed</Text>
                )}
              </Box>
              <Box>{item.metadata?.description}</Box>
              <Box>
                {item.metadata?.links && item.metadata?.links.length > 0 ? (
                  item.metadata?.links.map(link => (
                    <Box key={link.url}>
                      <a href={link.url} target="_blank" rel="noreferrer">
                        {link.title}
                      </a>
                    </Box>
                  ))
                ) : (
                  <Text color="gray.500">No links available</Text>
                )}
              </Box>
            </Stack>
          </Box>
        </Box>
      ))}
    </Grid>
  );
};

export default CuratedListSmallCard;
