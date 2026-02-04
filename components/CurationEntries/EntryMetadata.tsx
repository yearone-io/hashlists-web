'use client';
import React, { useState, useEffect, useRef } from 'react';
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
    const [shouldLoad, setShouldLoad] = useState<boolean>(
      showVerificationWarnings
    );
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      if (showVerificationWarnings) {
        setShouldLoad(true);
      }
    }, [showVerificationWarnings]);

    useEffect(() => {
      if (shouldLoad || !addressOfEntry) return;
      if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
        setShouldLoad(true);
        return;
      }
      const observer = new IntersectionObserver(
        entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            setShouldLoad(true);
          }
        },
        { rootMargin: '200px' }
      );
      if (containerRef.current) {
        observer.observe(containerRef.current);
      }
      return () => observer.disconnect();
    }, [shouldLoad, addressOfEntry]);

    useEffect(() => {
      const fetchInterfaces = async () => {
        setIsLoading(true);
        const interfaces = supportedNetworks[networkId].hasUPSupport
          ? await readInterfaces(addressOfEntry, networkId, {
              verifyImages: showVerificationWarnings,
            })
          : getEmptyInterfaceDetails();
        setInterfaces(interfaces);
        setIsLoading(false);
      };
      if (addressOfEntry && shouldLoad) {
        fetchInterfaces();
      }
    }, [addressOfEntry, networkId, shouldLoad, showVerificationWarnings]);

    if (!addressOfEntry) {
      return null;
    }

    return (
      <Box ref={containerRef}>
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
