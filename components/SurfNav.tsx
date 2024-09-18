// components/Header.tsx

import {
  Flex,
  Text,
  Link,
  HStack,
  VStack,
  Image,
  IconButton,
  Button,
  Tooltip,
  keyframes,
} from '@chakra-ui/react';
import { FaBookmark, FaRegBookmark, FaCog } from 'react-icons/fa';
import { IProfile, IProfileLink } from '@/utils/profileUtils';
import { IAsset } from '@/utils/assetUtils';
import { formatAddress } from '@/utils/utils';

interface SurfNavProps {
  randomProfile: IProfile | null;
  randomAsset: IAsset | null;
  randomLink: IProfileLink | null;
  profileUrl: string;
  assetUrl: string;
  hashSurferLogo: string;
  formattedName: React.ReactNode;
  isBookmarked: (link: IProfileLink) => boolean;
  toggleBookmark: (link: IProfileLink) => void;
  handleNextClick: () => void;
  onOpen: () => void;
}

const flowingGradient = keyframes`
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  `;

const SurfNav = ({
  randomProfile,
  randomAsset,
  randomLink,
  profileUrl,
  assetUrl,
  hashSurferLogo,
  formattedName,
  isBookmarked,
  toggleBookmark,
  handleNextClick,
  onOpen,
}: SurfNavProps) => {
  return (
    <Flex
      as="header"
      width="100%"
      bg="hashlists.grey"
      color="white"
      p={4}
      zIndex={10}
      justifyContent="space-between"
      alignItems="center"
    >
      <Flex alignItems="center" justifyContent={'center'} gap={6}>
        <Text
          fontSize={{ base: 'large', md: 'larger' }}
          fontFamily={'Tomorrow'}
          fontWeight="500"
          whiteSpace={'nowrap'}
        >
          {hashSurferLogo}
        </Text>
        <HStack alignItems="center">
          <VStack alignItems="flex-start">
            <Flex justifyContent={'center'} alignItems="center" gap={2}>
              <Text fontSize="xs" color="gray.300">
                Curator:
              </Text>
              <Image
                borderRadius="full"
                boxSize="25px"
                src={
                  randomProfile?.profileImages[0]?.url ||
                  randomAsset?.images[0]?.url
                }
                alt={randomProfile?.name || randomAsset?.lsp4TokenName}
                border="1px solid white"
                objectFit={'cover'}
              />
              <Link
                href={randomProfile ? profileUrl : assetUrl}
                isExternal
                color="blue.300"
                fontWeight="bold"
                fontSize={{ base: 'sm', md: 'md' }}
              >
                {formattedName}
              </Link>
            </Flex>
            <Text
              fontSize="xs"
              color="gray.300"
              whiteSpace="nowrap"
              overflow="hidden"
              textOverflow="ellipsis"
            >
              Hash: {formatAddress(randomProfile?.id || randomAsset?.id || '')}
            </Text>
          </VStack>
        </HStack>
        {/* Dynamic Curator Info */}
        <Flex flexDirection={'column'} alignItems="flex-start">
          <VStack alignItems="flex-start">
            <HStack>
              <Link
                href={randomLink?.url || ''}
                isExternal
                color="blue.300"
                fontWeight="bold"
                fontSize={{ base: 'xs', md: 'sm' }}
              >
                {randomLink?.title || 'No title provided'}
              </Link>
              {randomLink && (
                <IconButton
                  aria-label="Bookmark"
                  icon={
                    isBookmarked(randomLink) ? (
                      <FaBookmark />
                    ) : (
                      <FaRegBookmark />
                    )
                  }
                  onClick={() => toggleBookmark(randomLink)}
                  variant="ghost"
                  colorScheme="blue"
                  size="sm"
                />
              )}
            </HStack>
            {randomLink && (
              <Tooltip label={randomLink.url} aria-label="Link URL Tooltip">
                <Text
                  fontSize="xs"
                  color="gray.300"
                  maxWidth={{ base: '100px', md: '200px' }}
                  whiteSpace="nowrap"
                  overflow="hidden"
                  textOverflow="ellipsis"
                  cursor="pointer"
                >
                  🔗:{' '}
                  {randomLink.url
                    .replace('https://', '')
                    .replace('http://', '')}
                </Text>
              </Tooltip>
            )}
          </VStack>
        </Flex>
      </Flex>

      {/* Buttons */}
      <Flex gap={2}>
        <Button
          bgGradient="linear(to-r, red.400, orange.400, yellow.400, green.400, blue.400, purple.400)"
          backgroundSize="300% 300%"
          animation={`${flowingGradient} 2s ease infinite`}
          backgroundClip="border-box"
          color="white"
          _hover={{
            bgGradient:
              'linear(to-r, red.400, orange.400, yellow.400, green.400, blue.400, purple.400)',
            backgroundSize: '400% 400%',
          }}
          _focus={{ outline: 'none' }}
          fontFamily={'Montserrat'}
          borderRadius="10px"
          border="1px solid var(--chakra-colors-hashlists-grey)"
          onClick={handleNextClick}
          size={{ base: 'sm', md: 'md' }}
        >
          Next
        </Button>
        <IconButton
          icon={<FaCog />}
          aria-label="Settings"
          colorScheme="blue"
          borderRadius="10px"
          size={{ base: 'sm', md: 'md' }}
          onClick={onOpen}
        />
      </Flex>
    </Flex>
  );
};

export default SurfNav;
