'use client';
import React, { useEffect, useState } from 'react';
import {
  Avatar,
  Button,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Flex,
  Image,
  MenuGroup,
  Box,
  MenuDivider,
  IconButton,
} from '@chakra-ui/react';
import {
  useDisconnect,
  useWeb3Modal,
  useWeb3ModalAccount,
} from '@web3modal/ethers/react';
import { formatAddress } from '@/utils/utils';
import { useProfile } from '@/contexts/ProfileContext';
import Link from 'next/link';
import { supportedNetworks } from '@/constants/supportedNetworks';
import { HamburgerIcon } from '@chakra-ui/icons';

const WalletConnectButton = () => {
  const { open } = useWeb3Modal();
  const { disconnect } = useDisconnect();
  const { address, isConnected, chainId } = useWeb3ModalAccount();
  const { profile } = useProfile();
  const [supportedNetwork, setSupportNetwork] = useState(false);
  const [buttonMessage, setButtonMessage] = useState('Sign In');
  const [buttonStyling, setButtonStyling] = useState({
    background: '#FFF8DD',
    color: '#053241',
  });

  useEffect(() => {
    if (chainId && supportedNetworks[chainId]) {
      setSupportNetwork(true);
    } else {
      setSupportNetwork(false);
    }
  }, [chainId]);

  useEffect(() => {
    setButtonMessage(
      isConnected
        ? !profile
          ? formatAddress(address as string)
          : profile.name
        : 'Sign In'
    );
  }, [profile, isConnected, address]);

  useEffect(() => {
    setButtonStyling(
      isConnected
        ? { background: '#DB7C3D', color: '#fff' }
        : { background: '#FFF8DD', color: '#053241' }
    );
  }, [isConnected]);

  const profileImage =
    isConnected && profile && profile.mainImage ? (
      <Avatar
        size={'sm'}
        border={'1px solid #053241'}
        name={profile.name}
        src={profile.mainImage}
      />
    ) : null;

  return isConnected ? (
    <Menu>
      <MenuButton
        display={{ base: 'none', sm: 'inline-flex' }}
        as={Button}
        style={{
          fontFamily: 'Montserrat',
          fontWeight: 600,
          border: '1px solid #053241',
          borderRadius: 10,
          ...buttonStyling,
        }}
        size={'md'}
      >
        <Flex gap={2} alignItems={'center'} justifyContent={'center'}>
          {profileImage}
          {buttonMessage}
        </Flex>
      </MenuButton>
      <MenuList>
        <MenuItem
          display={{ base: 'flex', md: 'none' }}
          as={Link}
          href={'/curated-lists/create'}
        >
          Curate
        </MenuItem>
        <MenuItem as={Link} href={`/curators/${address}/curated-lists`}>
          View profile
        </MenuItem>
        <MenuDivider />
        <MenuGroup>
          <Flex
            mx={4}
            my={2}
            fontWeight={600}
            flexDirection={'row'}
            gap={2}
            alignItems={'center'}
          >
            <Box>Network:</Box>
            <Image
              height={'20px'}
              src={supportedNetworks[chainId!].icon}
              alt={supportedNetworks[chainId!].name}
            />
          </Flex>
          <MenuItem onClick={() => open({ view: 'Networks' })}>
            Change network
          </MenuItem>
          <MenuItem onClick={() => disconnect()}>Sign out</MenuItem>
        </MenuGroup>
      </MenuList>
    </Menu>
  ) : (
    <Button
      style={{
        fontFamily: 'Montserrat',
        fontWeight: 600,
        border: '1px solid #053241',
        borderRadius: 10,
        ...buttonStyling,
      }}
      onClick={() => open()}
      size={'md'}
    >
      {buttonMessage}
    </Button>
  );
};

export default WalletConnectButton;
