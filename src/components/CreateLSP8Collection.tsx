import React, { useState } from 'react';
import { useWeb3ModalAccount } from '@web3modal/ethers/react';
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
  HStack,
  VStack,
  Image,
  useToast,
  Flex,
} from '@chakra-ui/react';
import { formatAddress } from '@/utils/utils';
import LinksInput, { Url } from './LinksInput';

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
  const { address } = useWeb3ModalAccount();
  const toast = useToast();
  const [urls, setUrls] = useState<Url[]>([]);
  //const [tags, setTags] = useState<string[]>(initialData.tags || []);
  //const [tagInput, setTagInput] = useState<string>('');

  /*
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
  */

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
              bg="#D9D9D9"
              border="1px solid #053241"
              alt="Icon"
              src={''}
              mb={4}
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
                <Box>{formatAddress(address as string)}</Box>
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

            <FormControl id="image">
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
                  {...register('image')}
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
            <FormControl isInvalid={!!errors.description} isRequired>
              <FormLabel
                htmlFor="description"
                mb="0"
                mr="4"
                color={'#053241'}
                fontSize={'xl'}
                fontWeight={600}
                fontFamily={'Tomorrow'}
              >
                Description
              </FormLabel>
              <Textarea
                id="description"
                placeholder="Enter curated list description"
                variant="flushed"
                {...register('description', {
                  required: 'A description is required',
                })}
              />
              <FormErrorMessage>
                {errors.description && errors.description.message}
              </FormErrorMessage>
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
