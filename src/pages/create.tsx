// MyForm.tsx
import React, { useState } from 'react';
import { BrowserProvider, Eip1193Provider, ethers } from 'ethers';
import {
  useWalletInfo,
  useWeb3ModalAccount,
  useWeb3ModalProvider,
} from '@web3modal/ethers/react';
import { CreateFormData } from '@/types/create';
import { Box, Heading, Flex, useToast } from '@chakra-ui/react';
import FormStepper from '../components/FormStepper';
import CreateLSP8Collection from '../components/CreateLSP8Collection';
import SignInBox from '@/components/SignInBox';
import { createNewCuratedList } from '@/services/HashlistsProtocolService';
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
  // initiate toast
  const toast = useToast();
  const { address, chainId, isConnected } = useWeb3ModalAccount();
  const { walletInfo } = useWalletInfo();
  const { walletProvider } = useWeb3ModalProvider();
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
    by: !!address ? address : '',
  });

  const handleCreateCollection = async (data: CreateFormData) => {
    let curatedListAddress = null;
    if (!isConnected) throw Error('User disconnected');
    let  iconIpfsHash;
    if (data.icon) {
      iconIpfsHash = await pinFileToIPFS(data.title, data.icon);
      data.iconIpfsHash = iconIpfsHash;
    }
    setCollectionData(data);
    const provider = new BrowserProvider(walletProvider as Eip1193Provider);

    if (provider && chainId) {
      const currentNetwork = supportedNetworks.find(
        (net) => Number(net.chainId) === chainId
      );
      if (!currentNetwork) {
        console.error('Network not supported: ', chainId);
        return;
      }

      // attempt list creation; if successful register resulting address to user
      curatedListAddress = await createNewCuratedList(
        provider,
        currentNetwork.hashlistsProtocolAddress,
        data.title,
        data.ticker
      ).then((curatedListAddress) => {
        if (curatedListAddress) {
          toast({
            title: 'Creation successful',
            description: 'Your curated list has been created.',
            status: 'success',
            duration: 5000,
            isClosable: true,
          });
          return curatedListAddress;
        } else {
          throw Error('Error creating curated list');
        }
      }).then((curatedListAddress) => {
        // register curated list address to user
        if (walletProvider) {
          console.log("walletProvider", walletProvider)
        }
        return curatedListAddress;
      }).catch((error) => {
        console.error('Error: ', error);
        toast({
          title: 'Error',
          description: `Error:  ${error}`,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        return null;
      });
    }

    if (curatedListAddress && activeStep < steps.length - 1) {
      setActiveStep((prev) => prev + 1);
    }
  };

  return !address ? (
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
