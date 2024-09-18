'use client';

import {
  Box,
  Flex,
  Text,
  Link,
  HStack,
  VStack,
  Image,
  keyframes,
  useBreakpointValue,
  Tooltip,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useDisclosure,
  IconButton,
  useToast,
  Button,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import './hash-surf.css';
import {
  fetchProfiles,
  getRandomLink,
  getRandomProfile,
  IProfile,
  IProfileLink,
} from '@/utils/profileUtils';
import LightbulbLoader from '@/components/LightbulbLoader';
import { formatAddress } from '@/utils/utils';
import {
  FaExternalLinkAlt,
  FaCog,
  FaBookmark,
  FaRegBookmark,
  FaTrash,
} from 'react-icons/fa';
import {
  fetchAssets,
  getRandomAsset,
  getRandomLinkFromAsset,
  IAsset,
} from '@/utils/assetUtils';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';

const flowingGradient = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const HashSurfPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [profiles, setProfiles] = useState<IProfile[]>([]);
  const [assets, setAssets] = useState<IAsset[]>([]);
  const [randomProfile, setRandomProfile] = useState<IProfile | null>(null);
  const [randomAsset, setRandomAsset] = useState<IAsset | null>(null);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [randomLink, setRandomLink] = useState<IProfileLink | null>(null);
  const [bookmarks, setBookmarks] = useState<IProfileLink[]>([]);
  const [filterOption, setFilterOption] = useState<
    'profiles' | 'assets' | 'both'
  >('both');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const hashSurferLogo = useBreakpointValue({
    base: '# 🏄',
    md: 'hashsurfer 🏄',
  });

  const formattedName = useBreakpointValue({
    base: <FaExternalLinkAlt />,
    md: randomProfile ? randomProfile.name : randomAsset?.lsp4TokenName || '',
  });

  useEffect(() => {
    const createdTimestamp = Math.floor(Date.now() / 1000);
    const filter = searchParams.get('filter');

    // Set filter option from query param
    if (filter && ['profiles', 'assets', 'both'].includes(filter as string)) {
      setFilterOption(filter as 'profiles' | 'assets' | 'both');
    }

    // Fetch assets and profiles only once on initial load
    Promise.all([fetchAssets(), fetchProfiles(createdTimestamp)]).then(
      ([fetchedAssets, fetchedProfiles]) => {
        setAssets(fetchedAssets);
        setProfiles(fetchedProfiles);

        // Select initial random profile or asset based on filter
        selectRandomProfileOrAsset(
          fetchedProfiles,
          fetchedAssets,
          filter as 'profiles' | 'assets' | 'both'
        );

        setIsLoading(false);
      }
    );
  }, [searchParams]);

  const selectRandomProfileOrAsset = (
    profileList: IProfile[],
    assetList: IAsset[],
    filter: 'profiles' | 'assets' | 'both' = 'both'
  ) => {
    console.log('assets list', assetList);
    let isProfileLink;
    if (filter === 'profiles') {
      isProfileLink = true;
    } else if (filter === 'assets') {
      isProfileLink = false;
    } else {
      isProfileLink = Math.random() < 0.5;
    }

    if (isProfileLink) {
      const randomUP = getRandomProfile(profileList);
      const randomLink = getRandomLink(randomUP);
      setRandomProfile(randomUP);
      setRandomLink(randomLink);
      setIframeUrl(randomLink.url);
      setRandomAsset(null);
    } else {
      const randomAS = getRandomAsset(assetList);
      const randomAssetLink = getRandomLinkFromAsset(randomAS);
      setRandomAsset(randomAS);
      setRandomLink(randomAssetLink);
      setIframeUrl(randomAssetLink.url);
      setRandomProfile(null);
    }
  };

  const handleNextClick = () => {
    selectRandomProfileOrAsset(profiles, assets, filterOption);
  };

  const handleFilterChange = (filter: 'profiles' | 'assets' | 'both') => {
    setFilterOption(filter);
    router.push(`/hash-surfer/?filter=${filter}`);
    selectRandomProfileOrAsset(profiles, assets, filter);
  };

  const removeBookmark = (link: IProfileLink) => {
    const updatedBookmarks = bookmarks.filter(
      bookmark => bookmark.url !== link.url
    );
    setBookmarks(updatedBookmarks);
    localStorage.setItem('bookmarks', JSON.stringify(updatedBookmarks));
    toast({
      title: 'Bookmark removed.',
      description: `Removed ${link.title}`,
      status: 'info',
      duration: 2000,
      isClosable: true,
    });
  };

  const isBookmarked = (link: IProfileLink) => {
    return bookmarks.some(bookmark => bookmark.url === link.url);
  };

  const toggleBookmark = (link: IProfileLink) => {
    if (isBookmarked(link)) {
      // Remove bookmark
      const updatedBookmarks = bookmarks.filter(
        bookmark => bookmark.url !== link.url
      );
      setBookmarks(updatedBookmarks);
      localStorage.setItem('bookmarks', JSON.stringify(updatedBookmarks));
      toast({
        title: 'Bookmark removed.',
        description: `Removed ${link.title}`,
        status: 'info',
        duration: 2000,
        isClosable: true,
      });
    } else {
      // Add bookmark
      const newBookmark = { title: link.title, url: link.url };
      setBookmarks(prev => [...prev, newBookmark]);
      localStorage.setItem(
        'bookmarks',
        JSON.stringify([...bookmarks, newBookmark])
      );
      toast({
        title: 'Bookmark saved.',
        description: `Saved ${link.title}`,
        status: 'success',
        duration: 2000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    const savedBookmarks = localStorage.getItem('bookmarks');
    if (savedBookmarks) {
      setBookmarks(JSON.parse(savedBookmarks));
    }
  }, []);

  const profileUrl = `https://universalprofile.cloud/${randomProfile?.id}?assetGroup=collectibles`;
  const assetUrl = `https://universalprofile.cloud/asset/${randomAsset?.id}`;

  if (isLoading || !randomLink) {
    return <LightbulbLoader />;
  }

  return (
    <Box position="relative" w="100%" h="100vh">
      {/* Topbar */}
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
                Hash:{' '}
                {formatAddress(randomProfile?.id || randomAsset?.id || '')}
              </Text>
            </VStack>
          </HStack>
          {/* Dynamic Curator Info */}
          <Flex flexDirection={'column'} alignItems="flex-start">
            <VStack alignItems="flex-start">
              <HStack>
                <Link
                  href={randomLink.url}
                  isExternal
                  color="blue.300"
                  fontWeight="bold"
                  fontSize={{ base: 'xs', md: 'sm' }}
                >
                  {randomLink.title || 'No title provided'}
                </Link>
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
              </HStack>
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

      {/* Iframe for Surfing */}
      <Box
        as="iframe"
        src={iframeUrl || ''}
        width="100%"
        height="100%"
        zIndex={1}
        border="none"
        allowFullScreen
        onError={() => {
          selectRandomProfileOrAsset(profiles, assets);
        }}
      />

      {/* Drawer for Settings and Bookmarks */}
      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Surf Activity</DrawerHeader>
          <DrawerBody>
            <Link href="/" color="blue.500" fontWeight="bold">
              Back to Hashlists
            </Link>
            <VStack alignItems="flex-start" mt={4}>
              <Text fontSize="lg" fontWeight="bold">
                Surf Options
              </Text>
              <Button
                variant={filterOption === 'profiles' ? 'solid' : 'outline'}
                onClick={() => handleFilterChange('profiles')}
              >
                Profiles Only
              </Button>
              <Button
                variant={filterOption === 'assets' ? 'solid' : 'outline'}
                onClick={() => handleFilterChange('assets')}
              >
                Assets Only
              </Button>
              <Button
                variant={filterOption === 'both' ? 'solid' : 'outline'}
                onClick={() => handleFilterChange('both')}
              >
                Both Profiles and Assets
              </Button>
            </VStack>
            <VStack alignItems="flex-start" mt={4}>
              <Text fontSize="lg" fontWeight="bold">
                Bookmarks
              </Text>
              {bookmarks.length > 0 ? (
                bookmarks.map((bookmark, index) => (
                  <Flex
                    key={index}
                    alignItems="center"
                    justifyContent="space-between"
                    w="100%"
                  >
                    <Box>
                      <Link href={bookmark.url} isExternal color="blue.400">
                        {bookmark.title}
                      </Link>
                      <Text fontSize="xs" color="gray.500">
                        {bookmark.url}
                      </Text>
                    </Box>
                    <IconButton
                      icon={<FaTrash />}
                      aria-label="Remove Bookmark"
                      onClick={() => removeBookmark(bookmark)}
                      colorScheme="blue"
                      size="sm"
                      variant="ghost"
                    />
                  </Flex>
                ))
              ) : (
                <Text fontSize="sm" color="gray.500">
                  No bookmarks saved.
                </Text>
              )}
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
};

export default HashSurfPage;
