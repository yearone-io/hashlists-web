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
import { IListEntry } from '@/types/lsp8Data';
import { FaCheckCircle } from 'react-icons/fa';
import { bytes32ToAddress } from '@/utils/fieldValidations';

const MetaTable = ({
  entries,
  onPublishEntry,
  isLoading,
}: {
  entries: IListEntry[];
  onPublishEntry: (entry: IListEntry) => void;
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
    setNewItem(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Responsive table width
  // TODO TEST ON MOBILE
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
              w="50px"
            ></Th>
            <Th border="1px solid var(--chakra-colors-hashlists-grey)">
              Address
            </Th>
            <Th border="1px solid var(--chakra-colors-hashlists-grey)">
              Extracted Metadata
            </Th>
            <Th border="1px solid var(--chakra-colors-hashlists-grey)">
              Curator Note
            </Th>
          </Tr>
        </Thead>
        <Tbody>
          {items.map((item, index) => (
            <Tr key={index}>
              <Td
                border="1px solid var(--chakra-colors-hashlists-grey)"
                w="50px"
              >
                <FaCheckCircle />
              </Td>
              <Td border="1px solid var(--chakra-colors-hashlists-grey)">
                {bytes32ToAddress(item.addressOfEntry)}
              </Td>
              <Td border="1px solid var(--chakra-colors-hashlists-grey)">
                No metadata detected
              </Td>
              <Td border="1px solid var(--chakra-colors-hashlists-grey)"></Td>
            </Tr>
          ))}
          <Tr>
            <Td
              border="1px solid var(--chakra-colors-hashlists-grey)"
              w="50px"
              opacity=".4"
            >
              <FaCheckCircle />
            </Td>
            <Td border="1px solid var(--chakra-colors-hashlists-grey)">
              <Input
                name="addressOfEntry"
                value={newItem.addressOfEntry}
                onChange={handleInputChange}
                placeholder="Paste item contract address"
                border="none"
                autoComplete="off"
              />
            </Td>
            <Td border="1px solid var(--chakra-colors-hashlists-grey)">
              No metadata detected
            </Td>
            <Td border="1px solid var(--chakra-colors-hashlists-grey)">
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
      <Flex justifyContent="center" w="100%">
        <Button
          border="1px solid var(--chakra-colors-hashlists-grey)"
          borderRadius="10px"
          fontFamily={'Montserrat'}
          fontWeight={700}
          backgroundColor={'white'}
          mt={4}
          onClick={() => {
            onPublishEntry(newItem);
          }}
        >
          Publish New Entry
        </Button>
      </Flex>
    </Box>
  );
};

export default MetaTable;
