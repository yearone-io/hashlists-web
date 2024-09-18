'use client';

import {
  Box,
  useBreakpointValue,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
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
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';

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
      <Iframe
        iframeUrl={iframeUrl}
        onError={() => {
          selectRandomProfileOrAsset(profiles, assets);
        }}
      />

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
