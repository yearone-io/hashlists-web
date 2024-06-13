'use client';
import React from 'react';
import { Box, Flex, Text, Link, useBreakpointValue } from '@chakra-ui/react';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { FaSquareGithub } from 'react-icons/fa6';
import { formatAddress } from '@/utils/utils';
import NetworkSwitcher from './NetworkSwitcher';

const Footer: React.FC = () => {
  const displayMobileDesktop = useBreakpointValue({ base: 'none', md: 'flex' });
  const marginBorder = useBreakpointValue({ base: '1em', md: '3em' });
  return (
    <Box as="footer" m={marginBorder} borderTop="2px solid #053241">
      <Flex
        alignItems="center"
        justifyContent="space-between"
        py={8}
        px={{ base: 0, md: 7 }}
        mx={8}
      >
        <Flex alignItems="center">
          <Box minWidth={'170'} mr="20px">
            <NetworkSwitcher />
          </Box>
          <Flex display={displayMobileDesktop}>
            <Text
              fontSize="md"
              // fontFamily={inter.style.fontFamily}
              fontWeight={400}
              letterSpacing={1.5}
            >
              SC: {'XXxxx'}
            </Text>
            <Link href={'#'} isExternal ml="5px" size="14px" mt="4px">
              <FaExternalLinkAlt />
            </Link>
            <Link
              href="https://github.com/yearone-io/hashlists-protocol"
              isExternal
              ml="20px"
              fontSize="24px"
            >
              <FaSquareGithub />
            </Link>
          </Flex>
        </Flex>
        <Text
          fontSize="xs"
          // fontFamily={inter.style.fontFamily}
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
