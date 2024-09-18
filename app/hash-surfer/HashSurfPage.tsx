'use client';

import {
  Box,
  useBreakpointValue,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { useCallback, useEffect, useState } from 'react';
import BookmarksDrawer from '@/components/BookmarksDrawer';
import Iframe from '@/components/Iframe';
import SurfNav from '@/components/SurfNav';
import SurferLoader from '@/components/SurferLoader/SurferLoader';
import './hash-surf.css';
import {
  fetchProfiles,
  getRandomLink,
  getRandomProfile,
  IProfile,
  IProfileLink,
} from '@/utils/profileUtils';
import {
  fetchAssets,
  getRandomAsset,
  getRandomLinkFromAsset,
  IAsset,
} from '@/utils/assetUtils';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { useRouter } from 'next/navigation';

interface HashSurfPageProps {
  initialFilter: 'profiles' | 'assets' | 'all';
}

const HashSurfPage = ({ initialFilter }: HashSurfPageProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isIframeLoading, setIsIframeLoading] = useState(true);
  const [profiles, setProfiles] = useState<IProfile[]>([]);
  const [assets, setAssets] = useState<IAsset[]>([]);
  const [randomProfile, setRandomProfile] = useState<IProfile | null>(null);
  const [randomAsset, setRandomAsset] = useState<IAsset | null>(null);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [randomLink, setRandomLink] = useState<IProfileLink | null>(null);
  const [bookmarks, setBookmarks] = useState<IProfileLink[]>([]);
  const [filterOption, setFilterOption] = useState<
    'profiles' | 'assets' | 'all'
  >(initialFilter || 'all');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const router = useRouter();

  const hashSurferLogo = useBreakpointValue({
    base: '# 🏄',
    md: 'hashsurfer 🏄',
  });

  const formattedName = useBreakpointValue({
    base: <FaExternalLinkAlt />,
    md: randomProfile ? randomProfile.name : randomAsset?.lsp4TokenName || '',
  });

  const checkIfCanEmbed = async (url: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `/api/check-iframe?url=${encodeURIComponent(url)}`
      );
      const data = await response.json();
      return data.canEmbed;
    } catch (error) {
      console.error('Error checking if URL can be embedded:', error);
      return false;
    }
  };

  const selectRandomProfileOrAsset = useCallback(
    async (
      profileList: IProfile[],
      assetList: IAsset[],
      filter: 'profiles' | 'assets' | 'all' = 'all'
    ) => {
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
        const canEmbed = await checkIfCanEmbed(randomLink.url);
        if (!canEmbed) {
          await selectRandomProfileOrAsset(profileList, assetList, filter);
          return;
        }
        setRandomProfile(randomUP);
        setRandomLink(randomLink);
        setIframeUrl(randomLink.url);
        setRandomAsset(null);
      } else {
        const randomAS = getRandomAsset(assetList);
        const randomAssetLink = getRandomLinkFromAsset(randomAS);
        const canEmbed = await checkIfCanEmbed(randomAssetLink.url);
        if (!canEmbed) {
          await selectRandomProfileOrAsset(profileList, assetList, filter);
          return;
        }
        setRandomAsset(randomAS);
        setRandomLink(randomAssetLink);
        setIframeUrl(randomAssetLink.url);
        setRandomProfile(null);
      }
    },
    // Dependencies array
    [setRandomProfile, setRandomLink, setIframeUrl, setRandomAsset]
  );

  useEffect(() => {
    const createdTimestamp = Math.floor(Date.now() / 1000);

    // Fetch assets and profiles only once on initial load
    Promise.all([fetchAssets(), fetchProfiles(createdTimestamp)]).then(
      ([fetchedAssets, fetchedProfiles]) => {
        setAssets(fetchedAssets);
        setProfiles(fetchedProfiles);

        // Select initial random profile or asset based on filter
        selectRandomProfileOrAsset(
          fetchedProfiles,
          fetchedAssets,
          filterOption
        );

        setIsLoading(false);
      }
    );
  }, [filterOption, selectRandomProfileOrAsset]);

  useEffect(() => {
    setIsIframeLoading(true);
  }, [iframeUrl]);

  const handleNextClick = () => {
    selectRandomProfileOrAsset(profiles, assets, filterOption);
  };

  const handleFilterChange = (filter: 'profiles' | 'assets' | 'all') => {
    setFilterOption(filter);
    router.replace(`/hash-surfer/?filter=${filter}`);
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

  const handleIframeLoad = () => {
    setIsIframeLoading(false);
  };

  const handleIframeError = () => {
    setIsIframeLoading(false);
    toast({
      title: 'Failed to load content.',
      description: 'Loading a different link...',
      status: 'warning',
      duration: 2000,
      isClosable: true,
    });
    selectRandomProfileOrAsset(profiles, assets, filterOption);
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
    return <SurferLoader />;
  }

  return (
    <Box position="relative" w="100%" h="100vh">
      {/* Topbar */}
      <SurfNav
        randomProfile={randomProfile}
        randomAsset={randomAsset}
        randomLink={randomLink}
        profileUrl={profileUrl}
        assetUrl={assetUrl}
        hashSurferLogo={hashSurferLogo as string}
        formattedName={formattedName}
        isBookmarked={isBookmarked}
        toggleBookmark={toggleBookmark}
        handleNextClick={handleNextClick}
        onOpen={onOpen}
      />

      {/* Iframe for Surfing */}
      <Box position="relative" w="100%" h="100%">
        {isIframeLoading && (
          <Box
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            zIndex={2}
          >
            <SurferLoader />
          </Box>
        )}
        <Iframe
          iframeUrl={iframeUrl}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
        />
      </Box>

      {/* Drawer for Settings and Bookmarks */}
      <BookmarksDrawer
        isOpen={isOpen}
        onClose={onClose}
        bookmarks={bookmarks}
        filterOption={filterOption}
        handleFilterChange={handleFilterChange}
        removeBookmark={removeBookmark}
      />
    </Box>
  );
};

export default HashSurfPage;
