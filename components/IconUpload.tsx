import React, { useRef, useState, useEffect } from 'react';
import { Button, Flex, Text, Image as ImageComp } from '@chakra-ui/react';

const IconUpload = ({
  onFileChanged,
  initialImage,
}: {
  onFileChanged: (src: { file: File; width: number; height: number }) => void;
  initialImage?: File | null;
}) => {
  const [imageSrc, setImageSrc] = useState<string>('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialImage) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result as string);
      };
      reader.readAsDataURL(initialImage);
    }
  }, [initialImage]);

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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
          if (img.width !== img.height) {
            setError('Images must be a square');
            return;
          }
          setImageSrc(reader.result as string);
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

  return (
    <Flex flexDirection={'column'} alignItems={'center'}>
      <ImageComp
        borderRadius="full"
        boxSize="100px"
        bg="#D9D9D9"
        border="1px solid"
        src={imageSrc}
        mb={4}
      />
      <Button
        size="sm"
        bg="#2C5765"
        border="1px solid"
        borderRadius="10px"
        color="white"
        onClick={handleButtonClick}
      >
        Upload icon
      </Button>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileChange}
        accept="image/*"
      />
      <Text color={'red'}>{error}</Text>
    </Flex>
  );
};

export default IconUpload;
