// MyForm.tsx
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { CreateFormData } from '@/types/create';
import { Box, Heading, Flex, useToast } from '@chakra-ui/react';
import CreateLSP8Collection from '../../../components/CreateLSP8Collection';
import {
  useWalletInfo,
  useWeb3ModalAccount,
  useWeb3ModalProvider,
} from '@web3modal/ethers/react';
import FormStepper from '@/components/FormStepper';
import SignInBox from '@/components/SignInBox';
import { createNewCuratedList } from '@/services/HashlistsProtocolService';
import supportedNetworks from '@/consts/SupportedNetworks.json';
import { validNetworkIds } from '@/pages/utils';
import Error from 'next/error';
import { BrowserProvider, Eip1193Provider } from 'ethers';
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
  const [collectionData, setCollectionData] = useState<CreateFormData>({
    title: '',
    ticker: '',
    urls: null,
    description: '',
    icon: null,
    iconWidth: null,
    iconHeight: null,
    iconIpfsHash: null,
    image: null,
    by: !!address ? address : '',
  });

  const router = useRouter();
  const { networkId } = router.query;
  const urlNetworkId = parseInt(networkId as string);

  const handleCreateCollection = async (data: CreateFormData) => {
    console.log('walletInfo', walletInfo);
    console.log('walletProvider', walletProvider);
    if (!isConnected) alert('User disconnected');
    let iconIpfsHash;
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

      const curatedList = await createNewCuratedList(
        provider,
        currentNetwork.hashlistsProtocolAddress,
        data
      );
      if (curatedList) {
        toast({
          title: 'Curated List created',
          description: '💪 Curated list successfully created!',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });

        router.push(`/curated-list/${chainId}/${curatedList}/edit-entries`);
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
  };

  if (urlNetworkId && !validNetworkIds.includes(urlNetworkId)) {
    return <Error statusCode={404} />;
  }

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
        <FormStepper steps={steps} activeStep={0} />
      </Flex>
      <Box flex="1" w={'100%'} maxWidth="800px">
        <CreateLSP8Collection
          onSubmit={handleCreateCollection}
          initialData={collectionData}
        />
      </Box>
    </Flex>
  );
};

export default CreateForm;
