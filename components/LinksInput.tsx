import { AddIcon } from '@chakra-ui/icons';
import {
  Box,
  Flex,
  FormControl,
  FormLabel,
  HStack,
  IconButton,
  Input,
  InputGroup,
  InputRightElement,
  Tag,
  TagCloseButton,
  TagLabel,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';

export interface IUrlDetails {
  title: string;
  url: string;
}

export interface LinksInputProps {
  urls: IUrlDetails[];
  addUrl: (url: IUrlDetails) => void;
  removeUrl: (url: IUrlDetails) => void;
}

function isValidUrl(url: string) {
  try {
    new URL(url);
    return true;
  } catch (err) {
    return false;
  }
}

export default function LinksInput({
  urls,
  addUrl,
  removeUrl,
}: LinksInputProps) {
  const [error, setError] = useState<string>();
  const [linkTitle, setLinkTitle] = useState<string>('');
  const [linkUrl, setLinkUrl] = useState<string>('');

  const handleAddUrl = () => {
    if (linkTitle && linkUrl) {
      if (isValidUrl(linkUrl)) {
        addUrl({ title: linkTitle, url: linkUrl });
        setLinkTitle('');
        setLinkUrl('');
        setError(undefined);
      } else {
        setError('Please enter a valid URL');
      }
    } else {
      setError('Please enter a name and a URL');
    }
  };

  return (
    <FormControl id="urls">
      <Box display="flex" alignItems="center">
        <FormLabel
          mb="0"
          mr="4"
          color={'#053241'}
          fontSize={'lg'}
          fontWeight={600}
          fontFamily={'Tomorrow'}
        >
          Links
        </FormLabel>
        <InputGroup>
          <Input
            variant="flushed"
            placeholder="Link Name"
            value={linkTitle}
            onChange={e => setLinkTitle(e.target.value)}
          />
          <Input
            variant="flushed"
            type="url"
            placeholder="Link URL"
            value={linkUrl}
            onChange={e => setLinkUrl(e.target.value)}
          />
          <InputRightElement>
            <IconButton
              aria-label="Add URL"
              icon={<AddIcon color="#053241" />}
              onClick={handleAddUrl}
            />
          </InputRightElement>
        </InputGroup>
      </Box>
      <HStack mt={2} spacing={2}>
        {urls.map((urlDetails, index) => (
          <Tag
            key={index}
            size="lg"
            borderRadius="8px"
            border="1px solid #053241"
            bg="white"
          >
            <TagLabel as={Flex} gap={1} display={'flex'}>
              <Box color="#E6A377">{`${urlDetails.title}:`}</Box>
              <Box color="#DB7C3D" fontWeight={800}>{`${urlDetails.url}`}</Box>
            </TagLabel>
            <TagCloseButton onClick={() => removeUrl(urlDetails)} />
          </Tag>
        ))}
      </HStack>
      {error && <Text color={'red'}>{error}</Text>}
    </FormControl>
  );
}
