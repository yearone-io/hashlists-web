// MyForm.tsx
import React, { useState } from 'react';
import { useEthereum } from '@/contexts/EthereumContext';
import { CreateFormData } from '@/types/create';
import { Box, useToast, Heading, Flex } from '@chakra-ui/react';
import FormStepper from '../components/FormStepper';
import CreateLSP8Collection from '../components/CreateLSP8Collection';
import LSP8Mintable from '@lukso/lsp8-contracts/artifacts/LSP8Mintable.json';
import {
  LSP4_TOKEN_TYPES,
  LSP8_TOKEN_ID_FORMAT,
} from '@lukso/lsp-smart-contracts';
import { useNetwork } from '@/contexts/NetworkContext';
import SignInBox from '@/components/SignInBox';
import { createNewCuratedList } from '@/services/HashlistProtocolService';
import supportedNetworks from '@/consts/SupportedNetworks.json';
import { pinFileToIPFS } from '@/utils/ipfs';

const steps = [
  { title: 'Set list details', complete: false },
  {
    title: 'Add list items',
    complete: false,
  },
];

const CreateForm: React.FC = () => {
  const { account, provider } = useEthereum();
  const { network } = useNetwork();
  const [activeStep, setActiveStep] = useState(0);
  const [collectionData, setCollectionData] = useState<CreateFormData>({
    title: '',
    ticker: '',
    //type: '',
    //tags: [],
    urls: null,
    description: '',
    icon: null,
    iconIpfsHash: null,
    image: null,
    by: !!account ? account : '',
  });
  const toast = useToast();

  // set the account in collection data once its available
  if (account && !collectionData.by) {
    setCollectionData((prev) => ({ ...prev, by: account }));
  }

  const handleCreateCollection = async (data: CreateFormData) => {
    let iconIpfsHash;
    if (data.icon) {
      iconIpfsHash = await pinFileToIPFS(data.title, data.icon);
      data.iconIpfsHash = iconIpfsHash;
    }
    setCollectionData(data);
    const signer = await provider?.getSigner();
    console.log('Collection data:', data);
    console.log('Creating collection with signer:', signer);
    // submit to ipfs
    // TODO
    // TODO use data from form and ipfs in createMetadata
    // update creator issued assets
    if (provider && network) {
      const currentNetwork = supportedNetworks.find(
        (net) => net.name === network
      );
      if (!currentNetwork) {
        console.error('Network not supported: ', network);
        return;
      }

      const curatedList = await createNewCuratedList(
        provider,
        currentNetwork.hashlistProtocolAddress,
        data.title,
        data.ticker
      );
      if (curatedList) {
        toast({
          title: 'Curated List created',
          description: '💪💪💪💪💪💪💪💪💪💪💪💪',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
      } else {
        toast({
          title: 'Error',
          description: 'Something went wrong. Please try again.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      }
    }

    if (activeStep < steps.length - 1) {
      setActiveStep((prev) => prev + 1);
    }
  };

  return !account ? (
    <Flex height="100%" w="100%" alignContent="center" justifyContent="center">
      <SignInBox boxText={'Sign in to create a new hashlist'} />
    </Flex>
  ) : (
    <Flex
      display="flex"
      w={'100%'}
      py={6}
      px={'50px'}
      flexDirection={'row'}
      flexWrap={'wrap'}
      gap={16}
    >
      <Flex flexDir={'column'} w={'100%'} maxWidth="230px" gap={3}>
        <Heading
          size={'md'}
          fontWeight={600}
          fontFamily={'Tomorrow'}
          color={'#053241'}
        >
          Curate a hashlist
        </Heading>
        <FormStepper steps={steps} activeStep={activeStep} />
      </Flex>
      <Box flex="1" w={'100%'} maxWidth="800px">
        {activeStep === 0 && (
          <CreateLSP8Collection
            onSubmit={handleCreateCollection}
            initialData={collectionData}
          />
        )}
        {/* Placeholder for step 1 */}
        {activeStep === 1 && (
          <Box>
            <Heading size="md">Step 1: Add list items</Heading>
            {/* Implement Step 1 component here */}
          </Box>
        )}
      </Box>
    </Flex>
  );
};

export default CreateForm;
