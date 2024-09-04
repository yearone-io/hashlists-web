import React from 'react';
import { Box, Flex, Text, Link } from '@chakra-ui/react';
import { FaSquareGithub } from 'react-icons/fa6';

export default function Footer() {
  return (
    <Box as="footer" borderTop="2px solid #053241" height={'90px'}>
      <Flex
        alignItems="center"
        justifyContent="space-between"
        py={8}
        px={{ base: 0, md: '50px' }}
      >
        <Flex alignItems="center">
          <Flex display={["none", "none", "flex"]} gap={'20px'}>
            <Link
              href="https://github.com/yearone-io/hashlists-protocol"
              isExternal
              fontSize="24px"
            >
              <FaSquareGithub />
            </Link>
            <Link href={'/contracts'}>
              <Text fontSize="md" fontWeight={400} letterSpacing={1.5}>
                Deployed Contracts
              </Text>
            </Link>
            <Link href={'https://docs.hashlists.xyz'}>
              <Text fontSize="md" fontWeight={400} letterSpacing={1.5}>
                Docs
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
