import {
  Box,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  useBreakpointValue,
} from '@chakra-ui/react';
import { ICuratedListEntry } from '@/types/lsp8Data';
import EntryMetadata from './EntryMetadata';

export interface ICuratedListView {
  readonly entries: ICuratedListEntry[];
  readonly isLoading: boolean;
  readonly networkId: number;
}

const Entries = ({ entries, isLoading, networkId }: ICuratedListView) => {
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
              Extracted Interfaces
            </Th>
          </Tr>
        </Thead>
        <Tbody>
          {entries.map((entry, index) => (
            <Tr key={`${index}`}>
              <Td border="1px solid var(--chakra-colors-hashlists-grey)">
                <Box color="hashlists.grey" border="none">
                  {entry.addressOfEntry}
                </Box>
              </Td>
              <Td border="1px solid var(--chakra-colors-hashlists-grey)">
                <Box color="hashlists.grey" border="none">
                  {entry.curatorNote}
                </Box>
              </Td>
              <Td
                color="hashlists.grey"
                border="1px solid var(--chakra-colors-hashlists-grey)"
              >
                <EntryMetadata
                  addressOfEntry={entry.addressOfEntry}
                  networkId={networkId}
                />
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Box>
  );
};

export default Entries;
