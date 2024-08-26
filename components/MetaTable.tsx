import {
  Box,
  Button,
  Flex,
  Input,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  useBreakpointValue,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { FaCheckCircle, FaTrash } from 'react-icons/fa';
import { bytes32ToAddress, isValidEVMAddress } from '@/utils/fieldValidations';
import { ICuratedListEntry } from '@/types/lsp8Data';

export type PublishStatus = 'new' | 'modified' | 'published' | 'deleted';

export interface ICuratedListMetaTableEntry {
  data: ICuratedListEntry;
  error: { message: string; status: boolean };
  publishStatus: PublishStatus; // edits and new entries same processing
}

export interface ICuratedListMetaTable {
  readonly entries: ICuratedListMetaTableEntry[];
  readonly onPublishEntries: () => Promise<void>;
  readonly onEditEntry: (
    entry: ICuratedListMetaTableEntry,
    index: number
  ) => void;
  readonly readyToPublish: boolean;
  readonly isLoading: boolean;
  readonly isPublishing: boolean;
}

const MetaTable = ({
  entries,
  onEditEntry,
  onPublishEntries,
  readyToPublish,
  isLoading,
  isPublishing,
}: ICuratedListMetaTable) => {
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const { name, value } = e.target;
    const error = { ...entries[index].error };
    // check for errors
    if (name === 'addressOfEntry') {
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

  const handleAddNewItem = () => {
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
  };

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
        <Thead>
          <Tr>
            <Th border="1px solid var(--chakra-colors-hashlists-grey)">
              Address
            </Th>
            <Th border="1px solid var(--chakra-colors-hashlists-grey)">
              Curator Note
            </Th>
            <Th border="1px solid var(--chakra-colors-hashlists-grey)">
              Extracted Metadata
            </Th>
            <Th border="1px solid var(--chakra-colors-hashlists-grey)" w="50px">
              Status
            </Th>
            <Th
              border="1px solid var(--chakra-colors-hashlists-grey)"
              w="50px"
            ></Th>
          </Tr>
        </Thead>
        <Tbody>
          {entries.map((entry, index) => (
            <Tr key={`${index}`}>
              <Td border="1px solid var(--chakra-colors-hashlists-grey)">
                <Input
                  name="addressOfEntry"
                  value={entry.data.addressOfEntry}
                  onChange={e => handleInputChange(e, index)}
                  placeholder="Paste item contract address"
                  border="none"
                  autoComplete="off"
                  isDisabled={isPublishing}
                  maxLength={42}
                />
              </Td>
              <Td border="1px solid var(--chakra-colors-hashlists-grey)">
                <Input
                  name="curatorNote"
                  value={entry.data.curatorNote}
                  onChange={e => handleInputChange(e, index)}
                  placeholder="Describe the reasoning behind your curation"
                  border="none"
                  isDisabled={isPublishing}
                />
              </Td>
              <Td border="1px solid var(--chakra-colors-hashlists-grey)">
                todo: this will be its own component
              </Td>
              <Td
                border="1px solid var(--chakra-colors-hashlists-grey)"
                w="50px"
              >
                {entry.error.status === false ? (
                  <FaCheckCircle />
                ) : (
                  entry.error.message
                )}
              </Td>
              <Td
                border="1px solid var(--chakra-colors-hashlists-grey)"
                w="50px"
              >
                <Button
                  size="sm"
                  onClick={() => handleRemoveItem(index)}
                  variant="ghost"
                  colorScheme="red"
                >
                  <FaTrash />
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
        >
          Add Entry
        </Button>
      </Flex>
      <Flex justifyContent="center" w="100%" mt={4}>
        <Button
          border="1px solid var(--chakra-colors-hashlists-grey)"
          borderRadius="10px"
          fontFamily={'Montserrat'}
          fontWeight={700}
          backgroundColor={'white'}
          onClick={handlePublishEntries}
          isDisabled={!readyToPublish}
          isLoading={isPublishing}
        >
          Publish Changes
        </Button>
      </Flex>
    </Box>
  );
};

export default MetaTable;
