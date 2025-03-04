'use client';
import React, { useState, useEffect } from 'react';
import { Box } from '@chakra-ui/react';
import {
  getEmptyInterfaceDetails,
  IEntryInterfaces,
  readInterfaces,
} from '@/utils/interfaceDetection';
import LSP3ProfileViewer from '../LSP3ProfileViewer';
import LSP4DigitalAssetViewer from '../LSP4DigitalAssetViewer';
import { supportedNetworks } from '@/constants/supportedNetworks';

export interface IEntryMetadata {
  readonly addressOfEntry: string;
  readonly networkId: number;
  readonly showVerificationWarnings?: boolean;
}

const EntryMetadata = React.memo(
  ({
    addressOfEntry,
    networkId,
    showVerificationWarnings = false,
  }: IEntryMetadata) => {
    const [interfaces, setInterfaces] = useState<IEntryInterfaces>(
      getEmptyInterfaceDetails()
    );
    const [isLoading, setIsLoading] = useState<boolean>(false);

    useEffect(() => {
      const fetchInterfaces = async () => {
        setIsLoading(true);
        const interfaces = supportedNetworks[networkId].hasUPSupport
          ? await readInterfaces(addressOfEntry, networkId)
          : getEmptyInterfaceDetails();
        setInterfaces(interfaces);
        setIsLoading(false);
      };
      if (addressOfEntry) {
        fetchInterfaces();
      }
    }, [addressOfEntry, networkId]);

    if (!addressOfEntry) {
      return null;
    }

    return (
      <Box>
        {isLoading && <Box>Loading...</Box>}
        {interfaces.isLSP3Profile?.status && (
          <LSP3ProfileViewer
            data={interfaces.isLSP3Profile?.data[0]}
            address={addressOfEntry}
            ipfsGateway={supportedNetworks[networkId].ipfsGateway + '/'}
            isMetadataTampered={
              showVerificationWarnings &&
              !interfaces.isLSP3Profile.isMetadataVerified
            }
            isImageTampered={
              showVerificationWarnings &&
              !interfaces.isLSP3Profile.isImageDataVerified
            }
          />
        )}
        {interfaces.isLSP4DigitalAsset?.status && (
          <LSP4DigitalAssetViewer
            data={interfaces.isLSP4DigitalAsset?.data[0]}
            ipfsGateway={supportedNetworks[networkId].ipfsGateway + '/'}
            address={addressOfEntry}
            tokenName={interfaces.isLSP4DigitalAsset?.data[1]?.value}
            isMetadataTampered={
              showVerificationWarnings &&
              !interfaces.isLSP4DigitalAsset.isMetadataVerified
            }
            isImageTampered={
              showVerificationWarnings &&
              !interfaces.isLSP4DigitalAsset.isImageDataVerified
            }
          />
        )}
      </Box>
    );
  }
);

EntryMetadata.displayName = 'EntryMetadata';
export default EntryMetadata;
