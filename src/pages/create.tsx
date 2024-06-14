// MyForm.tsx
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
  StepIcon,
  StepNumber, Heading
} from "@chakra-ui/react";
import { AddIcon, ArrowForwardIcon } from '@chakra-ui/icons';
import {
  Stepper,
  Step,
  StepIndicator,
  StepStatus,
  StepTitle,
  StepDescription,
  StepSeparator,
} from '@chakra-ui/react';

const steps = [
  { title: 'Set list details', description: '1. Set list details' },
  { title: 'Add list items', description: '2. Add list items' },
];

const CreateForm: React.FC = () => {
  const { register, handleSubmit, control, setValue, getValues } =
    useForm<CreateFormData>();
  const [activeStep, setActiveStep] = useState(0);
  const toast = useToast();

  const onSubmit = (data: CreateFormData) => {
    console.log(data);
    toast({
      title: 'Form submitted',
      description: 'Your form has been submitted successfully.',
      status: 'success',
      duration: 5000,
      isClosable: true,
    });
  };

  const [tags, setTags] = React.useState<string[]>([]);
  const [tagInput, setTagInput] = React.useState<string>('');

  const [urls, setUrls] = React.useState<string[]>([]);
  const [urlInput, setUrlInput] = React.useState<string>('');

  const addTag = () => {
    if (tagInput && !tags.includes(tagInput)) {
      setTags([...tags, tagInput]);
      setTagInput('');
      setValue('tags', [...tags, tagInput]);
    }
  };

  const removeTag = (tag: string) => {
    const newTags = tags.filter((t) => t !== tag);
    setTags(newTags);
    setValue('tags', newTags);
  };

  const addUrl = () => {
    if (urlInput && !urls.includes(urlInput)) {
      setUrls([...urls, urlInput]);
      setUrlInput('');
      setValue('urls', [...urls, urlInput]);
    }
  };

  const removeUrl = (url: string) => {
    const newUrls = urls.filter((u) => u !== url);
    setUrls(newUrls);
    setValue('urls', newUrls);
  };

  return (
    <Box display="flex" p={4} marginLeft={10}>
      <Box>
        <Heading size={"md"}>Curate a hashlist</Heading>
        <Stepper
          marginTop={"4"}
          index={activeStep}
          orientation="vertical"
          height="400px"
          gap="0"
        >
          {steps.map((step, index) => (
            <Step key={index}>
              <StepIndicator>
                <StepStatus
                  complete={<StepIcon />}
                  incomplete={<StepNumber />}
                  active={<StepNumber />}
                />
              </StepIndicator>

              <Box flexShrink="0">
                <StepTitle>{step.title}</StepTitle>
                <StepDescription>{step.description}</StepDescription>
              </Box>

              <StepSeparator />
            </Step>
          ))}
        </Stepper>
      </Box>
      <Box flex="1" maxWidth="800px">
        <form onSubmit={handleSubmit(onSubmit)}>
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

                <FormControl id="title" isRequired>
                  <Box display="flex" alignItems="center">
                    <FormLabel mb="0" mr="4">Title</FormLabel>
                    <Input placeholder='Enter curated list title' variant='flushed' type="text" {...register('title')} />
                  </Box>
                </FormControl>

                <FormControl id="ticker" isRequired>
                  <Box display="flex" alignItems="center">
                    <FormLabel mb="0" mr="4">Ticker</FormLabel>
                    <Input placeholder='Enter ticker symbol (ex: CRT)' variant='flushed' type="text" {...register('ticker')} />
                  </Box>
                </FormControl>

                <FormControl id="by" isRequired>
                  <Box display="flex" alignItems="center">
                    <FormLabel mb="0" mr="4">By</FormLabel>
                    <Input disabled variant='flushed' type="text" value="0x43...Fe2" isReadOnly {...register('by')} />
                  </Box>
                </FormControl>

                <FormControl id="type" isRequired>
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


                <FormControl id="mainImage" isRequired>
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

                <FormControl id="description" isRequired>
                  <FormLabel>Description</FormLabel>
                  <Textarea placeholder="Enter text here" {...register('description')} />
                </FormControl>

                <HStack spacing={4}>
                  <Button
                    variant="outline"
                    onClick={() => setActiveStep((prev) => Math.max(prev - 1, 0))}
                  >
                    Cancel
                  </Button>
                  <Button
                    colorScheme="blue"
                    type="submit"
                    onClick={() =>
                      setActiveStep((prev) => Math.min(prev + 1, steps.length - 1))
                    }
                  >
                    Submit
                  </Button>
                </HStack>
              </Box>

            </HStack>
          </VStack>
        </form>
      </Box>
    </Box>
  );
};

export default CreateForm;
