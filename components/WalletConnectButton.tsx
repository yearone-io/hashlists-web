'use client';
import React, { useEffect, useState } from 'react';
import { Avatar, Button } from '@chakra-ui/react';
import { useWeb3Modal, useWeb3ModalAccount } from '@web3modal/ethers/react';
import { formatAddress } from '@/utils/utils';
import { useProfile } from '@/contexts/ProfileContext';

const WalletConnectButton = () => {
  const { open } = useWeb3Modal();
  const { address, isConnected } = useWeb3ModalAccount();
  const { profile } = useProfile();
  const [buttonMessage, setButtonMessage] = useState('Sign In');
  const [buttonStyling, setButtonStyling] = useState({
    background: '#FFF8DD',
    color: '#053241',
  });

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
        mr={2}
        size={'sm'}
        border={'1px solid #053241'}
        name={profile.name}
        src={profile.mainImage}
      />
    ) : null;
  return (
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
      {profileImage}
      {buttonMessage}
    </Button>
  );
};

export default WalletConnectButton;
