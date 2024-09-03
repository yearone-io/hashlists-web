'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreateFormData } from '@/types/create';
import {
  Box,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Flex,
  useToast,
} from '@chakra-ui/react';
import CreateLSP8Collection from '@/components/CreateLSP8Collection';
import {
  useWeb3ModalAccount,
  useWeb3ModalProvider,
} from '@web3modal/ethers/react';
import FormStepper from '@/components/FormStepper';
import SignInBox from '@/components/SignInBox';
import { createNewCuratedList } from '@/services/HashlistsProtocolService';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { pinFileToIPFS } from '@/utils/ipfs';
import { creationSteps, getNetwork } from '@/utils/utils';
import { useProfile } from '@/contexts/ProfileContext';
import { registerAssets } from '@/services/AssetRegistrationService';
import WalletNetworkSelectorButton from '@/components/AppNetworSelectorDropdown';
import { supportedNetworks } from '@/constants/supportedNetworks';

export default function Page({ params }: { params: { networkId: string } }) {
  // initiate toast
  const toast = useToast({ position: 'bottom-left' });
  const {
    address,
    chainId: walletNetworkId,
    isConnected,
  } = useWeb3ModalAccount();
  const { walletProvider } = useWeb3ModalProvider();
  const { issuedAssets, setIssuedAssets } = useProfile();
  const [isUserConnected, setIsUserConnected] = useState<boolean>(false);
  const [collectionData, setCollectionData] = useState<CreateFormData>({
    title: '',
    ticker: '',
    urls: [],
    description: '',
    icon: null,
    iconWidth: null,
    iconHeight: null,
    iconIpfsHash: null,
    image: null,
    imageHeight: null,
    imageWidth: null,
    imageIpfsHash: null,
    by: !!address ? address : '',
  });

  const router = useRouter();
  const setIpfsData = async (data: CreateFormData) => {
    try {
      let iconIpfsHash;
      if (data.icon) {
        iconIpfsHash = await pinFileToIPFS(data.title, data.icon);
        data.iconIpfsHash = iconIpfsHash;
      }
      let imageIpfsHash;
      if (data.image) {
        imageIpfsHash = await pinFileToIPFS(data.title, data.image);
        data.imageIpfsHash = imageIpfsHash;
      }
      setCollectionData(data);
    } catch (error: any) {
      console.error('Error pinning to IPFS', error);
      toast({
        title: 'Error',
        description: `Error creating curated list`,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const createList = async (
    provider: BrowserProvider,
    chainId: number,
    data: CreateFormData
  ) => {
    try {
      const currentNetwork = getNetwork(chainId);
      const curatedListAddress = await createNewCuratedList(
        provider,
        currentNetwork.hashlistsProtocolAddress,
        data
      );
      toast({
        title: 'Success',
        description: `Curated List created, now registering assets...`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      return curatedListAddress;
    } catch (error: any) {
      console.error('Error creating curated list', error);
      toast({
        title: 'Error',
        description: `Error creating curated list`,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return null;
    }
  };

  const registerCuratedListAssets = async (
    provider: BrowserProvider,
    chainId: number,
    curatedListAddress: string | null,
    issuedAssets: string[],
    creatorAddress: string
  ) => {
    try {
      if (
        curatedListAddress &&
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
      router.push(
        `/curated-lists/${chainId}/${curatedListAddress}/edit-entries`
      );
    } catch (error: any) {
      console.error('Error registering assets', error);
      toast({
        title: 'Error',
        description: `Error registering assets`,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return null;
    }
  };

  const handleCreateCollection = async (data: CreateFormData) => {
    if (!isConnected) alert('User disconnected');
    const provider = new BrowserProvider(walletProvider as Eip1193Provider);
    await setIpfsData(data);
    if (provider && walletNetworkId) {
      const curatedListAddress = await createList(
        provider,
        walletNetworkId,
        data
      );
      const creatorAddress = address;
      console.log('Registering assets...', curatedListAddress);
      await registerCuratedListAssets(
        provider,
        walletNetworkId,
        curatedListAddress,
        issuedAssets,
        creatorAddress as string
      );
    }
  };

  useEffect(() => {
    if (address) {
      setIsUserConnected(true);
    }
  }, [address]);
  // create button appears when user is connected to valid network
  return walletNetworkId && isUserConnected ? (
    <>
      <Breadcrumb
        separator="/"
        color={'hashlists.orange'}
        fontFamily={'Tomorrow'}
        fontWeight={600}
      >
        <BreadcrumbItem>
          <BreadcrumbLink href="/">#</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href={`/curated-lists/${params.networkId}`}>
            {`${supportedNetworks[params.networkId].name} Curations`}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink href="" mr={2}>
            Create
          </BreadcrumbLink>
          <WalletNetworkSelectorButton
            currentNetwork={parseInt(params.networkId)}
            urlTemplate={(networkId: number): string =>
              `/curated-lists/${networkId}/create`
            }
          />
        </BreadcrumbItem>
      </Breadcrumb>
      <Flex
        display="flex"
        w={'100%'}
        flexDirection={'row'}
        flexWrap={'wrap'}
        gap={16}
      >
        <Flex flexDir={'column'} w={'100%'} maxWidth="230px" gap={3}>
          <FormStepper steps={creationSteps} activeStep={0} />
        </Flex>
        <Box flex="1" w={'100%'} maxWidth="800px">
          <CreateLSP8Collection
            onSubmit={handleCreateCollection}
            initialData={collectionData}
            networkId={parseInt(params.networkId)}
          />
        </Box>
      </Flex>
    </>
  ) : (
    <>
      <Breadcrumb
        separator="/"
        color={'hashlists.orange'}
        fontFamily={'Tomorrow'}
        fontWeight={600}
      >
        <BreadcrumbItem>
          <BreadcrumbLink href="/">#</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href={`/curated-lists/${params.networkId}`}>
            {`${supportedNetworks[params.networkId].name} Curations`}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink href="" mr={2}>
            Create
          </BreadcrumbLink>
          <WalletNetworkSelectorButton
            currentNetwork={parseInt(params.networkId)}
            urlTemplate={(networkId: number): string =>
              `/curated-lists/${networkId}/create`
            }
          />
        </BreadcrumbItem>
      </Breadcrumb>
      <Flex
        height="100%"
        w="100%"
        alignContent="center"
        justifyContent="center"
        pt={4}
      >
        <SignInBox boxText={'Sign in to create a new hashlist'} />
      </Flex>
    </>
  );
}
