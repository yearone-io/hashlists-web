'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Table,
    Tbody,
    Td,
    Th,
    Thead,
    Tr,
  } from '@chakra-ui/react';
import { readInterfaces } from '@/utils/interfaceDetection';

  export interface IEntryMetadata {
    readonly addressOfEntry: string;
    readonly networkId: number;
    readonly networkProvider: any;
  }

const EntryMetadata = ({
    addressOfEntry,
    networkId,
    networkProvider,
  }: IEntryMetadata) => {
    
    if (!addressOfEntry) {
        return null;
    }
    const [interfaces, setInterfaces] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const fetchInterfaces = useCallback(async () => {
        setIsLoading(true);
        const interfaces = await readInterfaces(addressOfEntry, networkId, networkProvider);
        console.log("interfaces", interfaces);
        setInterfaces(interfaces);
        setIsLoading(false);
    }, [addressOfEntry, networkId, networkProvider]);

    useEffect(() => {
        fetchInterfaces();
    }, [fetchInterfaces]);

    return (
        <Box>
            Interface
            {isLoading && <Box>Loading...</Box>}
        </Box>
    );
}

export default EntryMetadata;

