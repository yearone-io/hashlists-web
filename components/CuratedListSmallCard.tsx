// components/CuratedListSmallCard.tsx
import { Badge, Box, Flex, Grid, Image, Stack, Text } from '@chakra-ui/react';
import React from 'react';
import { ILSP8Asset } from '../types/lsp8Data';

interface CuratedListSmallCardProps {
  curatedItems: ILSP8Asset[];
}

export const CuratedListSmallCard: React.FC<CuratedListSmallCardProps> = ({
  curatedItems,
}) => {
  console.log('format Items', curatedItems);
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
          _hover={{ shadow: 'md' }}
        >
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.title}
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
          )}

          {item.iconUrl ? (
            <Image
              src={item.iconUrl}
              alt={item.title}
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
          )}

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
              <Box>{item.description}</Box>
              <Box>
                {item.links && item.links.length > 0 ? (
                  item.links.map(link => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {link.title}
                    </a>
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
