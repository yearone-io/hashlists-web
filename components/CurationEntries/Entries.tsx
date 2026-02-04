import {
  Box,
  Flex,
  IconButton,
  Switch,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Text,
  Tooltip,
  Tr,
  useBreakpointValue,
} from '@chakra-ui/react';
import { ICuratedListEntry } from '@/types/lsp8Data';
import EntryMetadata from './EntryMetadata';
import { formatAddress } from '@/utils/utils';
import { CopyIcon } from '@chakra-ui/icons';
import { useState } from 'react';

export interface ICuratedListView {
  readonly entries: ICuratedListEntry[];
  readonly isLoading: boolean;
  readonly networkId: number;
}

const Entries = ({ entries, isLoading, networkId }: ICuratedListView) => {
  const tableWidth = useBreakpointValue({ base: '100%', md: 'auto' });
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [verifyMediaIntegrity, setVerifyMediaIntegrity] =
    useState<boolean>(false);

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address).then(() => {
      setCopiedAddress(address);
      setTimeout(() => setCopiedAddress(null), 2000); // Clear copied state after 2 seconds
    });
  };

  if (isLoading) {
    return <Box>Loading...</Box>;
  }

  return (
    <Box overflowX="auto" mr={3}>
      <Flex
        alignItems="center"
        justifyContent="space-between"
        mb={3}
        flexWrap="wrap"
        gap={2}
      >
        <Text color="hashlists.grey" fontSize="sm">
          Verify media integrity will re-fetch entry media from IPFS and may be
          slower.
        </Text>
        <Flex alignItems="center" gap={2}>
          <Text color="hashlists.grey" fontSize="sm">
            Verify media integrity
          </Text>
          <Switch
            isChecked={verifyMediaIntegrity}
            onChange={event => setVerifyMediaIntegrity(event.target.checked)}
            colorScheme="orange"
          />
        </Flex>
      </Flex>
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
          </Tr>
        </Thead>
        <Tbody>
          {entries.map((entry, index) => (
            <Tr key={`${index}`}>
              <Td border="1px solid white">
                <Flex
                  flexDirection={'row'}
                  gap={2}
                  alignItems={'center'}
                  justifyContent={'center'}
                >
                  <Box color="hashlists.grey" border="none">
                    {formatAddress(entry.addressOfEntry)}
                  </Box>
                  <Tooltip
                    label={
                      copiedAddress === entry.addressOfEntry
                        ? 'Copied!'
                        : 'Copy full address'
                    }
                    hasArrow
                    placement="top"
                    bg="hashlists.grey"
                  >
                    <IconButton
                      aria-label="Copy Address"
                      icon={<CopyIcon />}
                      size="sm"
                      variant="ghost"
                      onClick={() => handleCopy(entry.addressOfEntry)}
                    />
                  </Tooltip>
                </Flex>
              </Td>
              <Td border="1px solid white">
                <Box color="hashlists.grey" border="none">
                  {entry.curatorNote}
                </Box>
              </Td>
              <Td
                color="hashlists.grey"
                border="1px solid white"
                minWidth={'320px'}
                pt={4}
              >
                <EntryMetadata
                  addressOfEntry={entry.addressOfEntry}
                  networkId={networkId}
                  showVerificationWarnings={verifyMediaIntegrity}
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
