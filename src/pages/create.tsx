// MyForm.tsx
import React, { useState } from 'react';
import { BrowserProvider, Eip1193Provider, ethers } from 'ethers';
import {
  useWalletInfo,
  useWeb3ModalAccount,
  useWeb3ModalProvider,
} from '@web3modal/ethers/react';
import { CreateFormData } from '@/types/create';
import { Box, Heading, Flex } from '@chakra-ui/react';
import FormStepper from '../components/FormStepper';
import CreateLSP8Collection from '../components/CreateLSP8Collection';
import LSP8Mintable from '@lukso/lsp8-contracts/artifacts/LSP8Mintable.json';
import {
  LSP4_TOKEN_TYPES,
  LSP8_TOKEN_ID_FORMAT,
} from '@lukso/lsp-smart-contracts';
import SignInBox from '@/components/SignInBox';

const steps = [
  { title: 'Set list details', complete: false },
  {
    title: 'Add list items',
    complete: false,
  },
];

const CreateForm: React.FC = () => {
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
    image: null,
    by: !!address ? address : '',
  });

  const handleCreateCollection = async (data: CreateFormData) => {
    console.log('walletInfo', walletInfo);
    console.log('walletProvider', walletProvider);
    if (!isConnected) throw Error('User disconnected');
    setCollectionData(data);

    const ethersProvider = new BrowserProvider(
      walletProvider as Eip1193Provider
    );
    const signer = await ethersProvider.getSigner();
    const contractFactory = await new ethers.ContractFactory(
      LSP8Mintable.abi,
      LSP8Mintable.bytecode,
      signer
    );
    const nftCollection = await contractFactory.deploy(
      data.title, // collection name
      data.ticker, // collection symbol
      address, // hashlist creator
      LSP4_TOKEN_TYPES.COLLECTION,
      LSP8_TOKEN_ID_FORMAT.ADDRESS
    );
  };

  return !address ? (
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
