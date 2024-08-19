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
  Select,
} from '@chakra-ui/react';
import { useState } from 'react';

type Item = {
  address: string;
  chain: string;
  extractedMetadata: string;
  curatorNote: string;
};

const MetaTable = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [newItem, setNewItem] = useState<Item>({
    address: '',
    chain: 'Arbitrum',
    extractedMetadata: '',
    curatorNote: '',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setNewItem((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const addItem = () => {
    setItems([...items, newItem]);
    setNewItem({
      address: '',
      chain: 'Arbitrum',
      extractedMetadata: '',
      curatorNote: '',
    });
  };

  return (
    <Box>
      <Table variant="simple">
        <Thead>
          <Tr>
            <Th>Address</Th>
            <Th>Chain</Th>
            <Th>Extracted Metadata</Th>
            <Th>Curator Note</Th>
          </Tr>
        </Thead>
        <Tbody>
          {items.map((item, index) => (
            <Tr key={index}>
              <Td>{item.address}</Td>
              <Td>{item.chain}</Td>
              <Td>{item.extractedMetadata}</Td>
              <Td>{item.curatorNote}</Td>
            </Tr>
          ))}
          <Tr>
            <Td>
              <Input
                name="address"
                value={newItem.address}
                onChange={handleInputChange}
                placeholder="Paste item contract address"
              />
            </Td>
            <Td>
              <Select
                name="chain"
                value={newItem.chain}
                onChange={handleInputChange}
              >
                <option value="Arbitrum">Arbitrum</option>
                {/* Add other chain options here */}
              </Select>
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
      <Button mt={4} onClick={addItem}>
        Add Item
      </Button>
    </Box>
  );
};

export default MetaTable;
