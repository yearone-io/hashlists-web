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
import { FaCheckCircle, FaPlus, FaTrash } from 'react-icons/fa';
import { isValidEVMAddress } from '@/utils/fieldValidations';
import { ICuratedListEntry } from '@/types/lsp8Data';
import EntryMetadata from './EntryMetadata';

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
  readonly networkProvider: any;
}

const EntriesEdit = ({
  entries,
  onEditEntry,
  onPublishEntries,
  readyToPublish,
  isLoading,
  isPublishing,
  networkId,
  networkProvider,
}: ICuratedListEdit) => {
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
              Extracted Metadata
            </Th>
            <Th
              border="1px solid var(--chakra-colors-hashlists-grey)"
              w="50px"
              textTransform={'none'}
            >
              Status
            </Th>
            <Th border="1px solid white" w="50px"></Th>
          </Tr>
        </Thead>
        <Tbody>
          {entries.map((entry, index) => (
            <Tr key={`${index}`}>
              <Td border="1px solid var(--chakra-colors-hashlists-grey)">
                <Input
                  color="hashlists.grey"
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
                  color="hashlists.grey"
                  name="curatorNote"
                  value={entry.data.curatorNote}
                  onChange={e => handleInputChange(e, index)}
                  placeholder="Describe the reasoning behind your curation"
                  border="none"
                  isDisabled={isPublishing}
                />
              </Td>
              <Td
                color="hashlists.grey"
                border="1px solid var(--chakra-colors-hashlists-grey)"
              >
                <EntryMetadata
                  addressOfEntry={entry.data.addressOfEntry}
                  networkId={networkId}
                  networkProvider={networkProvider}
                />
              </Td>
              <Td
                border="1px solid var(--chakra-colors-hashlists-grey)"
                w="50px"
              >
                <Flex justifyContent={'center'} w="50px">
                  {entry.error.status === false ? (
                    <FaCheckCircle color="var(--chakra-colors-hashlists-grey)" />
                  ) : (
                    <Box color="red">{entry.error.message}</Box>
                  )}
                </Flex>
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
        >
          <Flex flexDirection={'row'} gap={2} alignItems={'center'}>
            <Box color="hashlists.grey">Add entry</Box>
            <FaPlus size={'12px'} color="var(--chakra-colors-hashlists-grey)" />
          </Flex>
        </Button>
      </Flex>
      <Flex justifyContent="center" w="100%" mt={4}>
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
      </Flex>
    </Box>
  );
};

export default EntriesEdit;
