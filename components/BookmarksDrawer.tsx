// components/BookmarksDrawer.tsx

import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  Link,
  VStack,
  Text,
  Flex,
  Box,
  IconButton,
  RadioGroup,
  Radio,
} from '@chakra-ui/react';
import { IProfileLink } from '@/utils/profileUtils';
import { FaTrash } from 'react-icons/fa';

interface BookmarksDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filterOption: 'profiles' | 'assets' | 'all';
  handleFilterChange: (filter: 'profiles' | 'assets' | 'all') => void;
  bookmarks: IProfileLink[];
  removeBookmark: (link: IProfileLink) => void;
}

const BookmarksDrawer = ({
  isOpen,
  onClose,
  filterOption,
  handleFilterChange,
  bookmarks,
  removeBookmark,
}: BookmarksDrawerProps) => {
  return (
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
            <RadioGroup
              onChange={value =>
                handleFilterChange(value as 'profiles' | 'assets' | 'all')
              }
              value={filterOption}
            >
              <VStack alignItems="flex-start">
                <Radio value="profiles">Profiles</Radio>
                <Radio value="assets">Digital Assets</Radio>
                <Radio value="all">All</Radio>
              </VStack>
            </RadioGroup>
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
  );
};

export default BookmarksDrawer;
