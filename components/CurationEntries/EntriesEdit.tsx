'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Flex,
  Input,
  Table,
  Tbody,
  Td,
  Textarea,
  Th,
  Thead,
  Tr,
  useBreakpointValue,
} from '@chakra-ui/react';
import { FaPlus, FaTrash } from 'react-icons/fa';
import { isValidEVMAddress } from '@/utils/fieldValidations';
import { ICuratedListEntry } from '@/types/lsp8Data';
import EntryMetadata from './EntryMetadata';
import { useSwitchNetwork, useWeb3ModalAccount } from '@web3modal/ethers/react';

export type PublishStatus = 'new' | 'modified' | 'published' | 'deleted';

export interface IEntryEdit {
  data: ICuratedListEntry;
  error: { message: string; status: boolean };
  publishStatus: PublishStatus; // edits and new entries same processing
}

export interface ICuratedListEdit {
  readonly entries: IEntryEdit[];
  readonly onPublishEntries: () => Promise<void>;
  readonly onEditEntry: (entry: IEntryEdit, index: number) => void;
  readonly readyToPublish: boolean;
  readonly isLoading: boolean;
  readonly isPublishing: boolean;
  readonly networkId: number;
}

const EntriesEdit = ({
  entries,
  onEditEntry,
  onPublishEntries,
  readyToPublish,
  isLoading,
  isPublishing,
  networkId,
}: ICuratedListEdit) => {
  const { chainId: walletNetworkId } = useWeb3ModalAccount();
  const { switchNetwork } = useSwitchNetwork();
  const [firstLoad, setFirstLoad] = useState<boolean>(false);
  const handleInputChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>,
    index: number
  ) => {
    let { name, value } = e.target;
    const error = { ...entries[index].error };
    // check for errors
    if (name === 'addressOfEntry') {
      value = value.toLowerCase();
      if (!isValidEVMAddress(value)) {
        error.status = true;
        error.message = 'Invalid address';
        // check if address is already in table
      } else if (
        entries.some(
          (entry, i) => i !== index && entry.data.addressOfEntry === value
        )
      ) {
        error.status = true;
        error.message = 'Already curated';
      } else {
        error.status = false;
        error.message = '';
      }
    } else if (name === 'curatorNote') {
      if (value.length > 255) {
        error.status = true;
        error.message = 'Note too long';
      } else {
        error.status = false;
        error.message = '';
      }
    }

    onEditEntry(
      {
        ...entries[index],
        data: {
          ...entries[index].data,
          [name]: name === 'addressOfEntry' ? value.toLowerCase() : value,
        },
        error,
        publishStatus: 'modified',
      },
      index
    );
  };

  const handleAddNewItem = useCallback(() => {
    onEditEntry(
      {
        data: {
          addressOfEntry: '',
          curatorNote: '',
        },
        error: { status: true, message: '' },
        publishStatus: 'modified',
      },
      entries.length
    );
  }, [entries.length, onEditEntry]);

  const handleRemoveItem = (index: number) => {
    onEditEntry(
      {
        data: {
          addressOfEntry: '',
          curatorNote: '',
        },
        error: { status: false, message: '' },
        publishStatus: 'deleted',
      },
      index
    );
  };

  const handlePublishEntries = () => {
    onPublishEntries();
  };

  useEffect(() => {
    if (firstLoad === false && isLoading === false) {
      setFirstLoad(true);
      if (!entries || entries.length === 0) {
        handleAddNewItem();
      }
    }
  }, [handleAddNewItem, isLoading, firstLoad, entries]);

  const tableWidth = useBreakpointValue({ base: '100%', md: 'auto' });

  if (isLoading) {
    return <Box>Loading...</Box>;
  }

  return (
    <Box overflowX="auto" mr={3}>
      <Table
        variant="simple"
        border="1px solid var(--chakra-colors-hashlists-grey)"
        borderRadius="md"
        width={tableWidth}
        minWidth="100%"
      >
        <Thead display={'none'}>
          <Tr>
            <Th
              border="1px solid var(--chakra-colors-hashlists-grey)"
              textTransform={'none'}
            >
              Address
            </Th>
            <Th
              border="1px solid var(--chakra-colors-hashlists-grey)"
              textTransform={'none'}
            >
              Curator Note
            </Th>
            <Th
              border="1px solid var(--chakra-colors-hashlists-grey)"
              textTransform={'none'}
            >
              Extracted Interfaces
            </Th>
            <Th border="1px solid white" w="50px"></Th>
          </Tr>
        </Thead>
        <Tbody>
          {entries.map((entry, index) => (
            <Tr key={`${index}`}>
              <Td border="1px solid white">
                <Input
                  color="hashlists.grey"
                  name="addressOfEntry"
                  value={entry.data.addressOfEntry}
                  onChange={e => handleInputChange(e, index)}
                  placeholder="Add a contract address"
                  border="none"
                  autoComplete="off"
                  isDisabled={isPublishing}
                  maxLength={42}
                  minW={'220px'}
                />
                {entry.error.status === true && (
                  <Box color="red">{entry.error.message}</Box>
                )}
              </Td>
              <Td border="1px solid white">
                <Textarea
                  color="hashlists.grey"
                  name="curatorNote"
                  value={entry.data.curatorNote}
                  onChange={e => handleInputChange(e, index)}
                  placeholder="Describe curation reason"
                  border="none"
                  autoComplete="off"
                  isDisabled={isPublishing}
                />
              </Td>
              <Td
                color="hashlists.grey"
                border="1px solid white"
                minWidth={'320px'}
                pt={2}
              >
                <EntryMetadata
                  addressOfEntry={entry.data.addressOfEntry}
                  networkId={networkId}
                />
              </Td>
              <Td border="1px solid white" w="50px">
                <Button
                  size="sm"
                  onClick={() => handleRemoveItem(index)}
                  variant="outline"
                  colorScheme="blue"
                  borderColor="white"
                >
                  <FaTrash color="var(--chakra-colors-hashlists-grey)" />
                </Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
      <Flex justifyContent="center" w="100%">
        <Button
          border="1px solid var(--chakra-colors-hashlists-grey)"
          borderRadius="10px"
          fontFamily={'Montserrat'}
          fontWeight={700}
          backgroundColor={'white'}
          mt={4}
          onClick={handleAddNewItem}
          size={'sm'}
          isLoading={isPublishing}
        >
          <Flex flexDirection={'row'} gap={2} alignItems={'center'}>
            <Box color="hashlists.grey">Add curation entry</Box>
            <FaPlus size={'12px'} color="var(--chakra-colors-hashlists-grey)" />
          </Flex>
        </Button>
      </Flex>
      <Flex justifyContent="center" w="100%" mt={4}>
        {walletNetworkId === networkId ? (
          <Button
            bg="#2C5765"
            color="white"
            onClick={handlePublishEntries}
            isDisabled={!readyToPublish}
            isLoading={isPublishing}
            borderRadius="10px"
          >
            Publish Changes
          </Button>
        ) : (
          <Flex flexDirection={'column'} maxWidth={'180px'} gap={2}>
            <Button
              bg="#2C5765"
              color="white"
              onClick={() => switchNetwork(networkId)}
            >
              Switch Network!
            </Button>
            <Box fontWeight={500} fontSize={'xs'} ml={2} color="red.500">
              Wrong network! Please switch.
            </Box>
          </Flex>
        )}
      </Flex>
    </Box>
  );
};

export default EntriesEdit;
