import React, { useState, useEffect } from 'react';
import {
  Flex,
  Box,
  Button,
  FormControl,
  Input,
  Image as ImageComp,
  IconButton,
  Text,
} from '@chakra-ui/react';
import { CloseIcon } from '@chakra-ui/icons';

export default function MainImageUpload({
  onFileChanged,
  initialImage,
}: {
  onFileChanged: (src: { file: File; width: number; height: number }) => void;
  initialImage?: File | null;
}) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialImage) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(initialImage);
    }
  }, [initialImage]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const fsMb = file.size / (1024 * 1024);
        const MAX_FILE_SIZE = 1;
        if (fsMb > MAX_FILE_SIZE) {
          setError('Selected image size exceeds 1MB.');
          return;
        }

        const img = new Image();
        img.onload = () => {
          setSelectedImage(reader.result as string);
          onFileChanged({
            file: file,
            width: img.width,
            height: img.height,
          });
          setError('');
        };

        img.onerror = () => {
          setError('Invalid image file');
        };

        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
  };

  return (
    <FormControl id="image">
      {selectedImage ? (
        <Flex
          position="relative"
          justifyContent="center"
          alignItems="center"
          borderWidth={2}
          borderStyle="dashed"
          borderColor="gray.300"
          p={4}
          bg="#D9D9D9"
          border="1px solid #053241"
        >
          <ImageComp
            src={selectedImage}
            alt="Selected Image"
            maxH="300px"
            objectFit="contain"
          />
          <IconButton
            position="absolute"
            top={2}
            right={2}
            size="sm"
            icon={<CloseIcon />}
            onClick={handleRemoveImage}
            aria-label="Remove image"
          />
        </Flex>
      ) : (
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
            id="imageInput"
            type="file"
            onChange={handleImageChange}
            style={{ display: 'none' }}
            accept="image/*"
          />
          <Box color="#053241">Drag into box</Box>
          <Box color="#053241">or</Box>
          <Button
            size="md"
            bg="#2C5765"
            border="1px solid #053241"
            borderRadius="10px"
            color="white"
            onClick={() => document.getElementById('imageInput')?.click()}
          >
            Upload main image
          </Button>
          <Box fontSize="sm" color="#053241" mt={2}>
            Must be a square image
          </Box>
        </Flex>
      )}
      <Text color={'red'}>{error}</Text>
    </FormControl>
  );
}
