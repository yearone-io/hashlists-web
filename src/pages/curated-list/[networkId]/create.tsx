import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { CreateFormData } from '@/types/create';
import { Box, Heading, Flex, useToast } from '@chakra-ui/react';
import CreateLSP8Collection from '../../../components/CreateLSP8Collection';
import {
  useWeb3ModalAccount,
  useWeb3ModalProvider,
} from '@web3modal/ethers/react';
import FormStepper from '@/components/FormStepper';
import SignInBox from '@/components/SignInBox';
import { createNewCuratedList } from '@/services/HashlistsProtocolService';
import supportedNetworks from '@/consts/SupportedNetworks.json';
import Error from 'next/error';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { pinFileToIPFS } from '@/utils/ipfs';
import { creationSteps, getNetwork, validNetworkIds } from '@/utils/utils';
import { useProfile } from '@/contexts/ProfileContext';
import { registerAssets } from '@/services/AssetRegistrationService';

const CreateForm: React.FC = () => {
  // initiate toast
  const toast = useToast({ position: 'bottom-left' });
  const { address, chainId, isConnected } = useWeb3ModalAccount();
  const { walletProvider } = useWeb3ModalProvider();
  const { issuedAssets, setIssuedAssets } = useProfile();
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
    let curatedListAddress = null;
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

      // attempt list creation; if successful register resulting address to user
      const creatorAddress = address;
      curatedListAddress = await createNewCuratedList(
        provider,
        currentNetwork.hashlistsProtocolAddress,
        data
      )
        .then((curatedListAddress) => {
          if (curatedListAddress) {
            toast({
              title: 'Success',
              description: 'List created!',
              status: 'success',
              duration: 5000,
              isClosable: true,
            });
          } else {
            throw Error('Error creating curated list');
          }
        })
        .then(async (curatedListAddress) => {
          console.log('Registering assets...', curatedListAddress);
          if (
            walletProvider &&
            // @ts-ignore
            walletProvider.isUniversalProfileExtension &&
            creatorAddress === address
          ) {
            const currentNetwork = getNetwork(chainId);
            await registerAssets(provider, currentNetwork, issuedAssets, [
              curatedListAddress,
            ]);
            toast({
              title: 'Success',
              description: `Verified your UP as the curator!`,
              status: 'success',
              duration: 5000,
              isClosable: true,
            });
            setIssuedAssets([...issuedAssets, curatedListAddress]);
          }
          router.push(`/curated-list/${chainId}/${curatedListAddress}/edit-entries`);
        })
        .catch((error) => {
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
        <FormStepper steps={creationSteps} activeStep={0} />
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
