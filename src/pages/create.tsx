// MyForm.tsx
import React, { useState } from 'react';
import { ethers } from 'ethers';
import { useEthereum } from '@/contexts/EthereumContext';
import { CreateFormData } from "@/types/create";
import {
  Box,
  useToast,
  Heading,
  Flex
} from "@chakra-ui/react";
import FormStepper from '../components/FormStepper'
import CreateLSP8Collection from '../components/CreateLSP8Collection'
import { formatAddress } from '@/utils/utils';
import LSP8Mintable from '@lukso/lsp8-contracts/artifacts/LSP8Mintable.json';
import { LSP4_TOKEN_TYPES, LSP8_TOKEN_ID_FORMAT } from '@lukso/lsp-smart-contracts';
import { useNetwork } from '@/contexts/NetworkContext';

const steps = [
  { title: 'Set list details',
    complete: false,
  },
  {
    title: 'Add list items',
    complete: false,
  },
];

const CreateForm: React.FC = () => {
  const { account, provider } = useEthereum();
  const { network } = useNetwork();
  console.log('account:', account);
  console.log('network:', network);
  const [activeStep, setActiveStep] = useState(0);
  const [collectionData, setCollectionData] = useState<CreateFormData>({
    title: '',
    ticker: '',
    type: '',
    tags: [],
    urls: [],
    description: '',
    icon: null,
    mainImage: null,
    by: formatAddress(account),
  });
  const toast = useToast();
  /**
   * 
   import BasicNFTCollectionArtifacts from './artifacts/BasicNFTCollection.json';

    const accounts = await ethers.getSigners();
    const deployer = accounts[0];

    const contractFactory = await new ethers.ContractFactory(
      BasicNFTCollectionArtifacts.abi,
      BasicNFTCollectionArtifacts.bytecode,
      deployer,
    );

    const nftCollection = contractFactory.deploy(
      'NFT Collection Name', // collection name
      'NFT', // collection symbol
      deployer.address,
    );
    const nftCollectionAddress = await nftCollection.getAddress();
    console.log('NFT Collection deployed to:', nftCollectionAddress);
    console.log('Check the block explorer to see the deployed contract');

   */

  const handleCreateCollection = async (data: CreateFormData) => {
    const signer = await provider?.getSigner();
    console.log('Creating collection with signer:', signer);
    // validate collection data
    // submit to ipfs
    // submit to blockchain
    // update creator issued assets
    const contractFactory = await new ethers.ContractFactory(
      LSP8Mintable.abi,
      LSP8Mintable.bytecode,
      signer,
    );
    const nftCollection = await contractFactory.deploy(
      'Hashlist Parent', // collection name
      'LIST', // collection symbol
      account,
      LSP4_TOKEN_TYPES.COLLECTION,
      LSP8_TOKEN_ID_FORMAT.ADDRESS
    );
    const nftCollectionAddress = nftCollection.deploymentTransaction();
    console.log('NFT Collection deployed to:', nftCollectionAddress);
    setCollectionData(data);
    if (activeStep < steps.length - 1) {
      setActiveStep((prev) => prev + 1);
    } else {
      toast({
        title: 'Form submitted',
        description: 'Your form has been submitted successfully.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <Box display="flex" w={"100%"} py={6} px={"50px"} flexDirection={"row"} flexWrap={"wrap"}>
      <Flex flexDir={"column"} w={"100%"} maxWidth="230px" gap={3}>
        <Heading size={"md"} fontWeight={600} fontFamily={'Tomorrow'} color={"#053241"}>Curate a hashlist</Heading>
        <FormStepper steps={steps} activeStep={activeStep} />
      </Flex>
      <Box flex="1" w={"100%"} maxWidth="800px">
        {activeStep === 0 && (
          <CreateLSP8Collection onSubmit={handleCreateCollection} initialData={collectionData} />
        )}
        {/* Placeholder for step 1 */}
        {activeStep === 1 && (
          <Box>
            <Heading size="md">Step 1: Add list items</Heading>
            {/* Implement Step 1 component here */}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default CreateForm;
