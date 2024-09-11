'use client';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Box } from '@chakra-ui/react';
import {
  getContractLabels,
  IEntryInterfaces,
  readInterfaces,
} from '@/utils/interfaceDetection';

export interface IEntryMetadata {
  readonly addressOfEntry: string;
  readonly networkId: number;
}

const EntryMetadata = ({ addressOfEntry, networkId }: IEntryMetadata) => {
  const [interfaces, setInterfaces] = useState<IEntryInterfaces>({
    isUknownContract: {
      status: true,
      data: [],
    },
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Memoize the values to avoid unnecessary re-renders and function recreations
  const memoizedAddress = useMemo(() => addressOfEntry, [addressOfEntry]);
  const memoizedNetworkId = useMemo(() => networkId, [networkId]);

  // Use useCallback to ensure fetchInterfaces is stable and doesn't change unless necessary
  const fetchInterfaces = useCallback(async () => {
    if (memoizedAddress) {
      setIsLoading(true);
      const interfaces = await readInterfaces(memoizedAddress, memoizedNetworkId);
      setInterfaces(interfaces);
      setIsLoading(false);
    }
  }, [memoizedAddress, memoizedNetworkId]);

  useEffect(() => {
    // Only fetch interfaces if the address is available
    if (memoizedAddress) {
      console.log('xxx Fetching interfaces for', memoizedAddress);
      fetchInterfaces();
    }
  }, [memoizedAddress, fetchInterfaces]);

  if (!memoizedAddress) {
    return null;
  }

  return (
    <Box>
      {getContractLabels(interfaces).join(', ')}
      {isLoading && <Box>Loading...</Box>}
    </Box>
  );
};

export default EntryMetadata;
