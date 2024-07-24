import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CreateFormData } from '@/types/create';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Tag,
  TagLabel,
  TagCloseButton,
  HStack,
  VStack,
  InputGroup,
  InputRightElement,
  IconButton,
  Select,
  Image,
  useToast,
  Flex,
} from '@chakra-ui/react';
import { AddIcon } from '@chakra-ui/icons';
import { formatAddress } from '@/utils/utils';

interface Url {
  name: string;
  value: string;
}

interface LinksInputProps {
  urls: Url[];
  addUrl: (url: Url) => void;
  removeUrl: (url: Url) => void;
}

const LinksInput: React.FC<LinksInputProps> = ({ urls, addUrl, removeUrl }) => {
  const [linkName, setLinkName] = useState<string>('');
  const [linkValue, setLinkValue] = useState<string>('');

  const handleAddUrl = () => {
    if (linkName && linkValue) {
      addUrl({ name: linkName, value: linkValue });
      setLinkName('');
      setLinkValue('');
    }
  };

  return (
    <FormControl id="urls" isRequired>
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
            value={linkName}
            onChange={(e) => setLinkName(e.target.value)}
          />
          <Input
            variant="flushed"
            type="url"
            placeholder="Link URL"
            value={linkValue}
            onChange={(e) => setLinkValue(e.target.value)}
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
        {urls.map((url, index) => (
          <Tag
            key={index}
            size="lg"
            borderRadius="8px"
            border="1px solid #053241"
            bg="white"
          >
            <TagLabel as={Flex} gap={1} display={'flex'}>
              <Box color="#E6A377">{`${url.name}:`}</Box>
              <Box color="#DB7C3D" fontWeight={800}>{`${url.value}`}</Box>
            </TagLabel>
            <TagCloseButton onClick={() => removeUrl(url)} />
          </Tag>
        ))}
      </HStack>
    </FormControl>
  );
};

interface CreateLSP8CollectionProps {
  onSubmit: (data: CreateFormData) => void;
  initialData: CreateFormData;
}

const CreateLSP8Collection: React.FC<CreateLSP8CollectionProps> = ({
  onSubmit,
  initialData,
}) => {
  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<CreateFormData>({ defaultValues: initialData, mode: 'onBlur' });
  const toast = useToast();
  const [tags, setTags] = useState<string[]>(initialData.tags || []);
  const [tagInput, setTagInput] = useState<string>('');
  const [urls, setUrls] = useState<Url[]>([]);

  const addTag = () => {
    if (tagInput && !tags.includes(tagInput)) {
      const newTags = [...tags, tagInput];
      setTags(newTags);
      setTagInput('');
      setValue('tags', newTags);
    }
  };

  const removeTag = (tag: string) => {
    const newTags = tags.filter((t) => t !== tag);
    setTags(newTags);
    setValue('tags', newTags);
  };

  const addUrl = (url: Url) => {
    setUrls([...urls, url]);
  };

  const removeUrl = (urlToRemove: Url) => {
    setUrls(
      urls.filter(
        (url) =>
          url.name !== urlToRemove.name && url.value !== urlToRemove.value
      )
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <VStack spacing={4} align="stretch">
        <HStack alignItems={'start'}>
          <Flex margin="0px 6px" flexDirection={'column'} alignItems={'center'}>
            <Image
              borderRadius="full"
              boxSize="100px"
              src="https://via.placeholder.com/100"
              alt="Upload icon"
              mb={4}
              border="1px solid #053241"
            />
            <Button
              size="sm"
              bg="#2C5765"
              border="1px solid #053241"
              borderRadius="10px"
              color="white"
            >
              Upload icon
            </Button>
          </Flex>
          <Flex width={'100%'} gap={3} flexDirection={'column'}>
            <FormControl isInvalid={!!errors.title} isRequired>
              <Box display="flex" alignItems="center">
                <FormLabel
                  htmlFor="title"
                  mb="0"
                  mr="4"
                  color={'#053241'}
                  fontSize={'xl'}
                  fontWeight={600}
                  fontFamily={'Tomorrow'}
                >
                  Title
                </FormLabel>
                <Input
                  id="title"
                  placeholder="Enter curated list title"
                  variant="flushed"
                  type="text"
                  {...register('title', { required: 'A title is required' })}
                />
              </Box>
              <FormErrorMessage>
                {errors.title && errors.title.message}
              </FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={!!errors.ticker} isRequired>
              <Box display="flex" alignItems="center">
                <FormLabel
                  htmlFor="ticker"
                  mb="0"
                  mr="4"
                  color={'#053241'}
                  fontSize={'lg'}
                  fontWeight={600}
                  fontFamily={'Tomorrow'}
                >
                  Ticker
                </FormLabel>
                <Input
                  id="ticker"
                  placeholder="Enter ticker symbol (ex: CRT)"
                  variant="flushed"
                  type="text"
                  {...register('ticker', {
                    required: true,
                    pattern: /^[A-Z]+$/i,
                  })}
                />
              </Box>
              <FormErrorMessage>
                {errors.ticker && 'Ticker must be up to 6 letters long'}
              </FormErrorMessage>
            </FormControl>

            <FormControl id="by">
              <Box display="flex" alignItems="center">
                <FormLabel
                  mb="0"
                  mr="4"
                  color={'#053241'}
                  fontSize={'lg'}
                  fontWeight={600}
                  fontFamily={'Tomorrow'}
                >
                  By
                </FormLabel>
                <Box>{formatAddress(initialData.by)}</Box>
              </Box>
            </FormControl>

            {/*
            <FormControl id="type" >
              <Box display="flex" alignItems="center">
                <FormLabel mb="0" mr="4">Type</FormLabel>
                <Select placeholder="Select option" {...register('type')}>
                  <option value="option1">Option 1</option>
                  <option value="option2">Option 2</option>
                  <option value="option3">Option 3</option>
                </Select>
              </Box>
            </FormControl>
            */}

            {/*
              <FormControl id="tags">
                <Box display="flex" alignItems="center">
                  <FormLabel mb="0" mr="4">Tags</FormLabel>
                  <InputGroup>
                    <Input
                      variant='flushed'
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                    />
                    <InputRightElement>
                      <IconButton
                        aria-label="Add tag"
                        icon={<AddIcon />}
                        onClick={addTag}
                      />
                    </InputRightElement>
                  </InputGroup>
                </Box>
                <HStack mt={2} spacing={2}>
                  {tags.map((tag, index) => (
                    <Tag key={index} size="md" borderRadius="full" variant="solid" colorScheme="blue">
                      <TagLabel>{tag}</TagLabel>
                      <TagCloseButton onClick={() => removeTag(tag)} />
                    </Tag>
                  ))}
                </HStack>
              </FormControl>
              */}

            <LinksInput urls={urls} addUrl={addUrl} removeUrl={removeUrl} />

            <FormControl id="mainImage">
              <Flex
                flexDirection="column"
                alignItems="center"
                borderWidth={2}
                borderStyle="dashed"
                borderColor="gray.300"
                p={4}
                textAlign="center"
                cursor="pointer"
                bg="#D9D9D9"
                border="1px solid #053241"
              >
                <Input
                  type="file"
                  {...register('mainImage')}
                  style={{ display: 'none' }}
                />
                <Box color="#053241">Drag into box</Box>
                <Box color="#053241">or</Box>
                <Button
                  size="md"
                  bg="#2C5765"
                  border="1px solid #053241"
                  borderRadius="10px"
                  color="white"
                >
                  Upload main image
                </Button>
                <Box fontSize="sm" color="#053241" mt={2}>
                  Recommended resolution 1800 x 900
                </Box>
              </Flex>
            </FormControl>

            <FormControl id="description">
              <FormLabel
                color={'#053241'}
                fontSize={'lg'}
                fontWeight={600}
                fontFamily={'Tomorrow'}
              >
                Description
              </FormLabel>
              <Textarea
                placeholder="Enter text here"
                {...register('description')}
              />
            </FormControl>

            <HStack spacing={4}>
              <Button variant="outline" border="1px solid #053241">
                Cancel
              </Button>
              <Button
                bg="#2C5765"
                color="white"
                isLoading={isSubmitting}
                type="submit"
              >
                Submit
              </Button>
            </HStack>
          </Flex>
        </HStack>
      </VStack>
    </form>
  );
};

export default CreateLSP8Collection;
