'use client';

import {
  Box,
  Button,
  Flex,
  Text,
  Link,
  HStack,
  VStack,
  Image,
  keyframes,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import './hash-surf.css'; // Include the CSS for the Hash Surf page
import {
  fetchProfiles,
  getRandomLink,
  getRandomProfile,
  IProfile,
  IProfileLink,
} from '@/utils/profileUtils';
import LightbulbLoader from '@/components/LightbulbLoader';

const flowingGradient = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const HashSurfPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [profiles, setProfiles] = useState<IProfile[]>([]); // Profiles are of type IProfile[]
  const [randomProfile, setRandomProfile] = useState<IProfile | null>(null); // Random profile is either IProfile or null initially
  const [iframeUrl, setIframeUrl] = useState<string | null>(null); // URL for iframe or null initially
  const [randomLink, setRandomLink] = useState<IProfileLink | null>(null); // Random link is either IProfileLink or null initially

  useEffect(() => {
    const createdTimestamp = Math.floor(Date.now() / 1000);
    fetchProfiles(createdTimestamp).then(profiles => {
      setProfiles(profiles);
      const randomUP = getRandomProfile(profiles);
      const randomLink = getRandomLink(randomUP);
      setRandomProfile(randomUP);
      setRandomLink(randomLink);
      setIframeUrl(randomLink.url);
      setIsLoading(false);
    });
  }, []);

  if (isLoading || !randomProfile || !randomLink) {
    return <LightbulbLoader />;
  }

  // Format the name as @name#abcd
  const formattedName = `@${randomProfile.name}#${randomProfile.id.slice(2, 6)}`;

  // Construct the link to the profile on universalprofile.cloud
  const profileUrl = `https://universalprofile.cloud/${randomProfile.id}?assetGroup=collectibles`;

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
        <Flex alignItems="center" justifyContent={'center'} gap={3}>
          {/* Hashlists Logo */}
          <Text
            fontSize={{ base: 'large', md: 'larger' }}
            fontFamily={'Tomorrow'}
            fontWeight="500"
          >
            hashsurfer 🏄
          </Text>

          {/* Dynamic Curated Profile Info with Link */}
          <HStack ml={4} alignItems="center">
            {/* Profile Image */}
            <Image
              boxSize="40px"
              borderRadius="full"
              src={
                randomProfile.profileImages[0]?.url ||
                'https://via.placeholder.com/40'
              }
              alt={randomProfile.name}
            />
            {/* Name with link to the entity */}
            <VStack alignItems="flex-start">
              <Link
                href={profileUrl}
                isExternal
                color="blue.300"
                fontWeight="bold"
              >
                Curator: {formattedName}
              </Link>
              <Text fontSize="xs" color="gray.300">
                Hash: {randomProfile.id}
              </Text>
            </VStack>
          </HStack>

          {/* Dynamic Curator Info */}
          <VStack alignItems="flex-start" ml={8}>
            <HStack>
              <Text fontSize="sm">Link Title: </Text>
              <Text color="blue.300">
                {randomLink.title || 'No title provided'}
              </Text>
            </HStack>

            <Link
              href={randomLink.url}
              isExternal
              color="blue.300"
              fontWeight="bold"
            >
              Go to link
            </Link>
          </VStack>
        </Flex>

        {/* Buttons */}
        <Flex gap={4} mt="30px">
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
            onClick={() => {
              const newRandomProfile = getRandomProfile(profiles);
              const newRandomLink = getRandomLink(newRandomProfile);
              setRandomProfile(newRandomProfile);
              setRandomLink(newRandomLink);
              setIframeUrl(newRandomLink.url);
            }}
          >
            Hash Surf
          </Button>
          <Link href={`/`}>
            <Button
              color={'hashlists.grey'}
              borderRadius="10px"
              border="1px solid var(--chakra-colors-hashlists-grey)"
              fontFamily={'Montserrat'}
              backgroundColor={'hashlists.yellow'}
            >
              Exit
            </Button>
          </Link>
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
          const fallbackProfile = getRandomProfile(profiles);
          const fallbackLink = getRandomLink(fallbackProfile);
          setRandomProfile(fallbackProfile);
          setRandomLink(fallbackLink);
          setIframeUrl(fallbackLink.url);
        }}
      />
    </Box>
  );
};

export default HashSurfPage;
