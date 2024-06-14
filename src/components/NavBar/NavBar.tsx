import React from 'react';
import Link from 'next/link';
import LogoIcon from '../../../public/logo.svg'
import ConnectButton from '../ConnectButton';
import { Box, Flex, Heading, Image } from "@chakra-ui/react";
import NetworkSwitcher from '../NetworkSwitcher';

/**
 * Provides a top navigation bar including links to all pages.
 */
const NavBar: React.FC = () => {
  return (
    <nav className="sticky top-0 z-10" >
      
       <Flex justify='space-between' alignItems='center' p='0 50px' borderBottom="2px solid #053241" >
          <Box>

              <Link
                href="/"
                className="flex  py-5 px-2 text-gray-700 hover:text-gray-900"
              >
               <Image
              src="/logo.svg"
              alt="Hashlists logo"
            />
              </Link>

          </Box>
          <Flex >
            {/* <Link
              href="/components"
              className="py-5 px-3 text-gray-700 hover:text-gray-900"
            >
              Components
            </Link>
            <Link
              href="/contexts"
              className="py-5 px-3 text-gray-700 hover:text-gray-900"
            >
              Contexts
            </Link>
            <Link
              href="/utils"
              className="py-5 px-3 text-gray-700 hover:text-gray-900"
            >
              Utility
            </Link> */}
            <Box>
              <NetworkSwitcher />
            </Box>
            <Box>
              <ConnectButton />
            </Box>
          </Flex>
        </Flex>
   
    </nav>
  );
};

export default NavBar;
