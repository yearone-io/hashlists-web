import { Box, Table, Tbody, Td, Th, Thead, Tr } from '@chakra-ui/react';
import { ICuratedListEntry } from '@/types/lsp8Data';

export interface ICuratedListView {
  readonly entries: ICuratedListEntry[];
  readonly isLoading: boolean;
}

const Entries = ({ entries, isLoading }: ICuratedListView) => {
  if (isLoading) {
    return <Box>Loading...</Box>;
  }

  return (
    <Table
      variant="simple"
      border="1px solid var(--chakra-colors-hashlists-grey)"
      borderRadius="md"
      width="100%"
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
              todo: this will be its own component
            </Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

export default Entries;
