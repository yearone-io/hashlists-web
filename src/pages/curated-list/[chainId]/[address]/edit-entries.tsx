import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
  Box,
  Flex,
  Button,
  Input,
  Text,
  Heading,
  Textarea,
  Select,
  useToast,
} from '@chakra-ui/react';
import { useEthereum } from '@/contexts/EthereumContext';
// import { fetchCuratedListDetails, addCuratedListItem } from '@/services/HashlistProtocolService';

interface ListItem {
  address: string;
  chain: string;
  metadata: string;
  note: string;
}

const EditCuratedList: React.FC = () => {
  const { account, provider } = useEthereum();
  const router = useRouter();
  const { chainId, curatedList } = router.query;
  const [listDetails, setListDetails] = useState<any>(null);
  const [items, setItems] = useState<ListItem[]>([]);
  const [newItem, setNewItem] = useState<ListItem>({
    address: '',
    chain: 'Arbitrum', // default value for chain
    metadata: '',
    note: '',
  });

  const toast = useToast();

  useEffect(() => {
    const fetchListDetails = async () => {
      if (provider && chainId && curatedList) {
        // const details = await fetchCuratedListDetails(provider, chainId as string, curatedList as string);
        // setListDetails(details);
      }
    };

    fetchListDetails();
  }, [provider, chainId, curatedList]);

  const handleAddItem = async () => {
    if (newItem.address && provider && chainId && curatedList) {
      const updatedItems = [...items, newItem];
      setItems(updatedItems);
      setNewItem({ address: '', chain: 'Arbitrum', metadata: '', note: '' });

      // const success = await addCuratedListItem(provider, chainId as string, curatedList as string, newItem.address);
      // if (success) {
      //   toast({
      //     title: 'Item Added',
      //     description: 'Item successfully added to the curated list.',
      //     status: 'success',
      //     duration: 5000,
      //     isClosable: true,
      //   });
      // } else {
      //   toast({
      //     title: 'Error',
      //     description: 'Failed to add item. Please try again.',
      //     status: 'error',
      //     duration: 5000,
      //     isClosable: true,
      //   });
      // }
    }
  };

  return (
    <Flex
      display="flex"
      w={'100%'}
      py={6}
      px={'50px'}
      flexDirection={'column'}
      flexWrap={'wrap'}
      gap={16}
    >
      {listDetails && (
        <Flex
          flexDirection="row"
          border="1px solid #E2E8F0"
          borderRadius="8px"
          p={4}
          mb={4}
          alignItems="center"
        >
          <Box>
            <img
              src={listDetails.image}
              alt={listDetails.title}
              style={{ borderRadius: '50%', width: '80px', height: '80px' }}
            />
          </Box>
          <Flex flexDirection="column" ml={4}>
            <Heading size="md">{listDetails.title}</Heading>
            <Text>By: {listDetails.by}</Text>
            <Text>{listDetails.description}</Text>
          </Flex>
        </Flex>
      )}

      <Flex flexDirection="column">
        <Heading size="md" mb={4}>
          Add Items to the Curated List
        </Heading>
        {items.map((item, index) => (
          <Flex key={index} mb={4} flexDirection="row" alignItems="center">
            <Text>{item.address}</Text>
            <Select value={item.chain} ml={4} readOnly>
              <option value="Arbitrum">Arbitrum</option>
              {/* Add other options as needed */}
            </Select>
            <Textarea value={item.metadata} ml={4} readOnly />
            <Textarea value={item.note} ml={4} readOnly />
            <Button
              ml={4}
              colorScheme="red"
              onClick={() => {
                const updatedItems = items.filter((_, i) => i !== index);
                setItems(updatedItems);
              }}
            >
              Remove
            </Button>
          </Flex>
        ))}

        <Flex mb={4} flexDirection="row" alignItems="center">
          <Input
            placeholder="Paste item contract address"
            value={newItem.address}
            onChange={(e) =>
              setNewItem({ ...newItem, address: e.target.value })
            }
          />
          <Select
            ml={4}
            value={newItem.chain}
            onChange={(e) => setNewItem({ ...newItem, chain: e.target.value })}
          >
            <option value="Arbitrum">Arbitrum</option>
            {/* Add other chain options as needed */}
          </Select>
          <Textarea
            ml={4}
            placeholder="No metadata detected"
            value={newItem.metadata}
            onChange={(e) =>
              setNewItem({ ...newItem, metadata: e.target.value })
            }
          />
          <Textarea
            ml={4}
            placeholder="Describe the reasoning behind your curation"
            value={newItem.note}
            onChange={(e) => setNewItem({ ...newItem, note: e.target.value })}
          />
          <Button ml={4} colorScheme="green" onClick={handleAddItem}>
            Add item
          </Button>
        </Flex>
      </Flex>

      <Flex justifyContent="flex-end" mt={4}>
        <Button
          colorScheme="gray"
          mr={4}
          onClick={() => router.push('/curated-list')}
        >
          Cancel
        </Button>
        <Button
          colorScheme="teal"
          onClick={() => router.push(`/curated-list/${chainId}/${curatedList}`)}
        >
          Save
        </Button>
      </Flex>
    </Flex>
  );
};

export default EditCuratedList;
