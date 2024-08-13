// MyForm.tsx
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useEthereum } from '@/contexts/EthereumContext';
import { CreateFormData } from '@/types/create';
import { Box, useToast, Heading, Flex } from '@chakra-ui/react';
import FormStepper from '../../../components/FormStepper';
import CreateLSP8Collection from '../../../components/CreateLSP8Collection';
import { useNetwork } from '@/contexts/NetworkContext';
import SignInBox from '@/components/SignInBox';
import { createNewCuratedList } from '@/services/HashlistProtocolService';
import supportedNetworks from '@/consts/SupportedNetworks.json';

// List of valid curated list IDs
const validNetworkIds = [4201, 42, 42161, 421614]; // TODO move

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
    urls: null,
    description: '',
    icon: null,
    image: null,
    by: !!account ? account : '',
  });
  const toast = useToast();
  const router = useRouter();
  const { chainId } = router.query;

  useEffect(() => {
    const curatedListId = parseInt(chainId as string);
    if (chainId && !validNetworkIds.includes(curatedListId)) {
      toast({
        title: 'Invalid Network ID',
        description: 'The network ID provided is invalid: ' + curatedListId,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      // router.push('/error'); // TODO? Redirect to an error page or home
    }
  }, [chainId, router, toast]);

  // set the account in collection data once its available
  if (account && !collectionData.by) {
    setCollectionData((prev) => ({ ...prev, by: account }));
  }

  const handleCreateCollection = async (data: CreateFormData) => {
    setCollectionData(data);
    const signer = await provider?.getSigner();
    console.log('Collection data:', data);
    console.log('Creating collection with signer:', signer);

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
          description: '💪 Curated list successfully created!',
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
    <Flex
      height="100%"
      w="100%"
      alignContent="center"
      justifyContent="center"
      pt={4}
    >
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
