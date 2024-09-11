'use client';
import React, { useState, useEffect, useCallback } from 'react';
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

  useEffect(() => {
    const fetchInterfaces = async () => {
      setIsLoading(true);
      const interfaces = await readInterfaces(addressOfEntry, networkId);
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
      {getContractLabels(interfaces).join(', ')}
      {isLoading && <Box>Loading...</Box>}
    </Box>
  );
};

export default EntryMetadata;
