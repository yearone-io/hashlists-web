import React, { useEffect, useState } from 'react';
import { useWeb3ModalAccount, useSwitchNetwork } from '@web3modal/ethers/react';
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
  Flex,
} from '@chakra-ui/react';
import { formatAddress } from '@/utils/utils';
import LinksInput, { IUrlDetails } from './LinksInput';
import IconUpload from '@/components/IconUpload';
import MainImageUpload from '@/components/MainImageUpload';

interface CreateLSP8CollectionProps {
  onSubmit: (data: CreateFormData) => void;
  initialData: CreateFormData;
  networkId: number;
}

const CreateLSP8Collection: React.FC<CreateLSP8CollectionProps> = ({
  onSubmit,
  initialData,
  networkId,
}) => {
  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<CreateFormData>({ defaultValues: initialData, mode: 'onBlur' });
  const { address, chainId: walletNetworkId } = useWeb3ModalAccount();
  const { switchNetwork } = useSwitchNetwork();
  const [urls, setUrls] = useState<IUrlDetails[]>(initialData.urls || []);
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

  const addUrl = (url: IUrlDetails) => {
    setUrls([...urls, url]);
  };

  const removeUrl = (urlToRemove: IUrlDetails) => {
    setUrls(
      urls.filter(
        url => url.title !== urlToRemove.title && url.url !== urlToRemove.url
      )
    );
  };

  useEffect(() => {
    setValue(
      'urls',
      urls.map(entry => ({ title: entry.title, url: entry.url }))
    );
  }, [urls, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Flex flexDirection={'row'} gap={8}>
        <IconUpload
          initialImage={initialData.icon ? initialData.icon : null}
          onFileChanged={({ file, width, height }) => {
            setValue('icon', file);
            setValue('iconWidth', width);
            setValue('iconHeight', height);
          }}
        />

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
                      onChange={(e) => setTagInput(e.target.url)}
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

          <MainImageUpload
            initialImage={initialData.image ? initialData.image : null}
            onFileChanged={({ file, width, height }) => {
              setValue('image', file);
              setValue('imageWidth', width);
              setValue('imageHeight', height);
            }}
          />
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
          <Flex width={'100%'} justifyContent={'flex-end'}>
            {walletNetworkId === networkId ? (
              <Button
                bg="#2C5765"
                color="white"
                isLoading={isSubmitting}
                type="submit"
              >
                Publish
              </Button>
            ) : (
              <Flex flexDirection={'column'} maxWidth={'180px'} gap={2}>
                <Button
                  bg="#2C5765"
                  color="white"
                  onClick={() => switchNetwork(networkId)}
                >
                  Switch Network!
                </Button>
                <Box fontWeight={500} fontSize={'xs'} ml={2} color="red.500">
                  Wrong network! Please switch.
                </Box>
              </Flex>
            )}
          </Flex>
        </Flex>
      </Flex>
    </form>
  );
};

export default CreateLSP8Collection;
