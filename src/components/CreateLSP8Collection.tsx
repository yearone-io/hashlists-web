import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CreateFormData } from "@/types/create";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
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
  Flex
} from "@chakra-ui/react";
import { AddIcon } from '@chakra-ui/icons';

interface CreateLSP8CollectionProps {
  onSubmit: (data: CreateFormData) => void;
  initialData: CreateFormData;
}

const CreateLSP8Collection: React.FC<CreateLSP8CollectionProps> = ({ onSubmit, initialData }) => {
  const { register, handleSubmit, setValue } = useForm<CreateFormData>({ defaultValues: initialData });
  const toast = useToast();
  const [tags, setTags] = useState<string[]>(initialData.tags || []);
  const [tagInput, setTagInput] = useState<string>('');
  const [urls, setUrls] = useState<string[]>(initialData.urls || []);
  const [urlInput, setUrlInput] = useState<string>('');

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

  const addUrl = () => {
    if (urlInput && !urls.includes(urlInput)) {
      const newUrls = [...urls, urlInput];
      setUrls(newUrls);
      setUrlInput('');
      setValue('urls', newUrls);
    }
  };

  const removeUrl = (url: string) => {
    const newUrls = urls.filter((u) => u !== url);
    setUrls(newUrls);
    setValue('urls', newUrls);
  };
  // <form onSubmit={handleSubmit(onSubmit)}>
  return (
      <VStack spacing={4} align="stretch">
        <HStack alignItems={"start"}>
          <Box textAlign="center" marginLeft={"6"} marginRight={"6"}>
            <Image
              borderRadius="full"
              boxSize="100px"
              src="https://via.placeholder.com/100"
              alt="Upload icon"
              mb={4}
            />
            <Button colorScheme="blue">Upload icon</Button>
          </Box>
          <Box width={"100%"}>
            <FormControl id="title" >
              <Box display="flex" alignItems="center">
                <FormLabel mb="0" mr="4">Title</FormLabel>
                <Input placeholder='Enter curated list title' variant='flushed' type="text" {...register('title')} />
              </Box>
            </FormControl>

            <FormControl id="ticker" >
              <Box display="flex" alignItems="center">
                <FormLabel mb="0" mr="4">Ticker</FormLabel>
                <Input placeholder='Enter ticker symbol (ex: CRT)' variant='flushed' type="text" {...register('ticker')} />
              </Box>
            </FormControl>

            <FormControl id="by" >
              <Box display="flex" alignItems="center">
                <FormLabel mb="0" mr="4">By</FormLabel>
                <Input disabled variant='flushed' type="text" value="0x43...Fe2" isReadOnly {...register('by')} />
              </Box>
            </FormControl>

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

            <HStack>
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

              <FormControl id="urls">
                <Box display="flex" alignItems="center">
                  <FormLabel mb="0" mr="4">Links</FormLabel>
                  <InputGroup>
                    <Input
                      variant='flushed'
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                    />
                    <InputRightElement>
                      <IconButton
                        aria-label="Add URL"
                        icon={<AddIcon />}
                        onClick={addUrl}
                      />
                    </InputRightElement>
                  </InputGroup>
                </Box>
                <HStack mt={2} spacing={2}>
                  {urls.map((url, index) => (
                    <Tag key={index} size="md" borderRadius="full" variant="solid" colorScheme="green">
                      <TagLabel>{url}</TagLabel>
                      <TagCloseButton onClick={() => removeUrl(url)} />
                    </Tag>
                  ))}
                </HStack>
              </FormControl>
            </HStack>

            <FormControl id="mainImage" >
              <FormLabel>Main Image</FormLabel>
              <Box
                borderWidth={2}
                borderStyle="dashed"
                borderColor="gray.300"
                p={4}
                textAlign="center"
                cursor="pointer"
              >
                <Input type="file" {...register('mainImage')} style={{ display: 'none' }} />
                <Box>Drag into box or</Box>
                <Button mt={2} colorScheme="blue">Upload main image</Button>
                <Box fontSize="sm" color="gray.500" mt={2}>
                  Recommended resolution 1800 x 900
                </Box>
              </Box>
            </FormControl>

            <FormControl id="description" >
              <FormLabel>Description</FormLabel>
              <Textarea placeholder="Enter text here" {...register('description')} />
            </FormControl>

            <HStack spacing={4}>
              <Button variant="outline" type="button" onClick={() => onSubmit(initialData)}>
                Cancel
              </Button>
              <Button colorScheme="blue" onClick={() => onSubmit(initialData)}>
                Submit
              </Button>
            </HStack>
          </Box>
        </HStack>
      </VStack>
  );
};

export default CreateLSP8Collection;
