import {
  Box,
  Button,
  Input,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { IListEntry } from '@/types/lsp8Data';
import { FaCheckCircle } from 'react-icons/fa';

const MetaTable = ({
  entries,
  onAddEntry,
  isLoading,
}: {
  entries: IListEntry[];
  onAddEntry: (entry: IListEntry) => void;
  isLoading: boolean;
}) => {
  const [items, setItems] = useState<IListEntry[]>([]);
  const [newItem, setNewItem] = useState<IListEntry>({
    //temp item
    addressOfEntry: '',
  });

  useEffect(() => {
    setItems(entries);
  }, [entries]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setNewItem((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (isLoading) {
    return <Box>Loading...</Box>;
  }

  return (
    <Box>
      <Table
        variant="simple"
        border=" 1px solid var(--chakra-colors-hashlists-grey)"
        borderRadius="md"
      >
        <Thead>
          <Tr>
            <Th
              border=" 1px solid var(--chakra-colors-hashlists-grey)"
              w="50px"
            ></Th>
            <Th border=" 1px solid var(--chakra-colors-hashlists-grey)">
              Address
            </Th>
            <Th border=" 1px solid var(--chakra-colors-hashlists-grey)">
              Extracted Metadata
            </Th>
            <Th border=" 1px solid var(--chakra-colors-hashlists-grey)">
              Curator Note
            </Th>
          </Tr>
        </Thead>
        <Tbody>
          {items.map((item, index) => (
            <Tr key={index}>
              <Td
                border=" 1px solid var(--chakra-colors-hashlists-grey)"
                w="50px"
              >
                <FaCheckCircle />
              </Td>
              <Td border=" 1px solid var(--chakra-colors-hashlists-grey)">
                {item.addressOfEntry}
              </Td>
              <Td border=" 1px solid var(--chakra-colors-hashlists-grey)">
                No metadata detected
              </Td>
              <Td border=" 1px solid var(--chakra-colors-hashlists-grey)"></Td>
            </Tr>
          ))}
          <Tr>
            <Td
              border=" 1px solid var(--chakra-colors-hashlists-grey)"
              w="50px"
              opacity=".4"
            >
              <FaCheckCircle />
            </Td>
            <Td border=" 1px solid var(--chakra-colors-hashlists-grey)">
              <Input
                name="addressOfEntry"
                value={newItem.addressOfEntry}
                onChange={handleInputChange}
                placeholder="Paste item contract address"
                border="none"
              />
            </Td>
            <Td border=" 1px solid var(--chakra-colors-hashlists-grey)">
              No metadata detected
            </Td>
            <Td border=" 1px solid var(--chakra-colors-hashlists-grey)">
              <Input
                name="curatorNote"
                value={newItem.curatorNote}
                onChange={handleInputChange}
                placeholder="Describe the reasoning behind your curation"
                border="none"
              />
            </Td>
          </Tr>
        </Tbody>
      </Table>
      <Button
        mt={4}
        onClick={() => {
          onAddEntry(newItem);
        }}
      >
        Add Item
      </Button>
    </Box>
  );
};

export default MetaTable;
