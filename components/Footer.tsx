'use client';
import React from 'react';
import { Box, Flex, Text, Link, useBreakpointValue } from '@chakra-ui/react';
import { FaSquareGithub } from 'react-icons/fa6';

const Footer: React.FC = () => {
  return (
    <Box as="footer" borderTop="2px solid #053241" height={'90px'}>
      <Flex
        alignItems="center"
        justifyContent="space-between"
        py={8}
        px={{ base: '20px', md: '50px' }}
      >
        <Flex alignItems="center">
          <Flex gap={2}>
            <Link
              href="https://github.com/yearone-io/hashlists-protocol"
              isExternal
              fontSize="24px"
            >
              <FaSquareGithub />
            </Link>
            <Link href={'/contracts'}>
              <Text fontSize="md" fontWeight={400} letterSpacing={1.5}>
                Contracts
              </Text>
            </Link>
          </Flex>
        </Flex>
        <Text
          fontSize="xs"
          lineHeight="xs"
          fontWeight={500}
          letterSpacing={1.5}
        >
          built by
          <Link
            href="https://twitter.com/YearOneIO"
            textDecoration="underline"
            target="blank"
          >
            @yearoneio
          </Link>
        </Text>
      </Flex>
    </Box>
  );
};

export default Footer;
