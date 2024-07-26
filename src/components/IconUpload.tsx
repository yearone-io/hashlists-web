import React, { useRef, useState } from 'react';
import { Button, Flex, Image } from '@chakra-ui/react';

const IconUpload = ({
  onFileChanged,
}: {
  onFileChanged: (src: string) => void;
}) => {
  const [imageSrc, setImageSrc] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
        setImageSrc(reader.result as string);
        onFileChanged(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Flex margin="0px 6px" flexDirection={'column'} alignItems={'center'}>
      <Image
        borderRadius="full"
        boxSize="100px"
        bg="#D9D9D9"
        border="1px solid #053241"
        src={imageSrc}
        mb={4}
      />
      <Button
        size="sm"
        bg="#2C5765"
        border="1px solid #053241"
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
    </Flex>
  );
};

export default IconUpload;
