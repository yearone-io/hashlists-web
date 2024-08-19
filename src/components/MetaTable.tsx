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
  useToast,
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { IListEntry } from '@/types/curatedList';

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
      <Table variant="simple">
        <Thead>
          <Tr>
            <Th>Address</Th>
            <Th>Extracted Metadata</Th>
            <Th>Curator Note</Th>
          </Tr>
        </Thead>
        <Tbody>
          {items.map((item, index) => (
            <Tr key={index}>
              <Td>{item.addressOfEntry}</Td>
              <Td>{item.extractedMetadata}</Td>
              <Td>{item.curatorNote}</Td>
            </Tr>
          ))}
          <Tr>
            <Td>
              <Input
                name="addressOfEntry"
                value={newItem.addresOfEntry}
                onChange={handleInputChange}
                placeholder="Paste item contract address"
              />
            </Td>
            <Td>No metadata detected</Td>
            <Td>
              <Input
                name="curatorNote"
                value={newItem.curatorNote}
                onChange={handleInputChange}
                placeholder="Describe the reasoning behind your curation"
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
