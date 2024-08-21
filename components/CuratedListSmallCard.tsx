// components/CuratedList.tsx
import { Box, Image, Text, Badge, Flex, Grid } from '@chakra-ui/react';
import { FC } from 'react';

interface CuratedItem {
  id: number;
  title: string;
  author: string;
  tags: string[];
  description: string;
  imageUrl: string;
}

const curatedItems: CuratedItem[] = [
  {
    id: 1,
    title: 'Community Take Over Meme Coins',
    author: '0x43...Fe2',
    tags: ['ERC Assets', 'Memes', 'ERC20'],
    description: 'A meticulously researched and crafted list of the best ...',
    imageUrl: '/path/to/image.png', // replace with your actual image path
  },
  // Add more items as needed
];

export const CuratedListSmallCard: FC = () => {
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
          key={item.id}
          maxW="sm"
          borderWidth="1px"
          borderRadius="lg"
          overflow="hidden"
          _hover={{ shadow: 'md' }}
        >
          <Image src={item.imageUrl} alt={item.title} />

          <Box p="6">
            <Box d="flex" alignItems="baseline">
              {item.tags.map((tag, index) => (
                <Badge
                  key={index}
                  borderRadius="full"
                  px="2"
                  colorScheme="teal"
                  mr="2"
                >
                  {tag}
                </Badge>
              ))}
            </Box>

            <Text mt="1" fontWeight="bold" as="h3" lineHeight="tight">
              {item.title}
            </Text>

            <Text color="gray.500">By: {item.author}</Text>

            <Text mt="2" color="gray.700">
              {item.description}
            </Text>
          </Box>
        </Box>
      ))}
    </Grid>
  );
};

export default CuratedListSmallCard;
