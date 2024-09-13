'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreateFormData } from '@/types/create';
import {
  Box,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Center,
  Flex,
  Spinner,
  Text,
  useToast,
} from '@chakra-ui/react';
import CreateLSP8Collection from '@/components/CreateLSP8Collection';
import {
  useWeb3ModalAccount,
  useWeb3ModalProvider,
} from '@web3modal/ethers/react';
import FormStepper from '@/components/FormStepper';
import SignInBox from '@/components/SignInBox';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { pinFileToIPFS } from '@/utils/ipfs';
import { creationSteps, getNetwork } from '@/utils/utils';
import { useProfile } from '@/contexts/ProfileContext';
import WalletNetworkSelectorButton from '@/components/AppNetworSelectorDropdown';
import { fetchImageAsFile } from '@/utils/interfaceDetection';
import {
  getAssetBasicInfo,
  updateCuratedListDetails,
} from '@/services/HashlistsProtocolService';

export default function EditCuratedListMetadata({
  params,
}: {
  params: { networkId: string; curatedListAddress: string };
}) {
  const toast = useToast({ position: 'bottom-left' });
  const {
    address,
    chainId: walletNetworkId,
    isConnected,
  } = useWeb3ModalAccount();
  const { walletProvider } = useWeb3ModalProvider();
  const { issuedAssets, setIssuedAssets } = useProfile();
  const [isUserConnected, setIsUserConnected] = useState<boolean>(false);
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState<boolean>(true);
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

  // Fetch data using the curatedListAddress when the component mounts
  useEffect(() => {
    const fetchData = async () => {
      try {
        const fetchedData = await getAssetBasicInfo(
          parseInt(params.networkId),
          params.curatedListAddress
        );
        console.log('fetchedData', fetchedData);
        if (fetchedData) {
          const iconData = fetchedData.metadata?.icons
            ? fetchedData.metadata.icons[0]
            : null;
          const imageData = fetchedData.metadata?.images
            ? fetchedData.metadata.images[0][0]
            : null;
          const ipfsGateway = getNetwork(
            parseInt(params.networkId)
          ).ipfsGateway;
          setCollectionData({
            title: fetchedData.metadata?.name || '',
            ticker: fetchedData.symbol,
            urls: fetchedData.metadata?.links || [],
            description: fetchedData.metadata?.description || '',
            icon: iconData?.url
              ? await fetchImageAsFile(ipfsGateway, iconData.url)
              : null,
            iconWidth: iconData?.width || null,
            iconHeight: iconData?.height || null,
            iconIpfsHash: iconData?.url.split('/')[-1] || null,
            image: imageData?.url
              ? await fetchImageAsFile(ipfsGateway, imageData.url)
              : null,
            imageHeight: imageData?.height || null,
            imageWidth: imageData?.width || null,
            imageIpfsHash: imageData?.url.split('/')[-1] || null,
            by: fetchedData.creators[0],
          });
          console.log('collectionData', collectionData);
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Error fetching asset data', error);
        toast({
          title: 'Error',
          description: 'Error fetching curated list details',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      }
    };

    fetchData();
  }, [
    params.curatedListAddress,
    params.networkId,
    setIsLoading,
    collectionData,
    toast,
  ]);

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
        description: `Error updating curated list`,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const updateList = async (
    provider: BrowserProvider,
    chainId: number,
    data: CreateFormData
  ) => {
    const currentNetwork = getNetwork(chainId);

    await updateCuratedListDetails(
      provider,
      params.curatedListAddress,
      currentNetwork.ipfsGateway,
      data
    );
    toast({
      title: 'Success',
      description: `Curated List updated successfully.`,
      status: 'success',
      duration: 5000,
      isClosable: true,
    });
  };

  const handleUpdateCollection = async (data: CreateFormData) => {
    if (!isConnected) alert('User disconnected');
    const provider = new BrowserProvider(walletProvider as Eip1193Provider);
    await setIpfsData(data);
    if (provider && walletNetworkId) {
      try {
        await updateList(provider, walletNetworkId, data);
        router.push(
          `/curated-lists/${params.networkId}/${params.curatedListAddress}/edit-entries`
        );
      } catch (error: any) {
        console.log('Error updating curated list', error);
        setError(`Error updating curated list ${error.message}`);
      }
    }
  };

  useEffect(() => {
    if (address) {
      setIsUserConnected(true);
    }
  }, [address]);

  if (isLoading) {
    return (
      <>
        <Center>
          <Spinner size="xl" />
        </Center>
      </>
    );
  }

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
            {'Curations'}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink href="" mr={2}>
            Edit
          </BreadcrumbLink>
          <WalletNetworkSelectorButton
            currentNetwork={parseInt(params.networkId)}
            urlTemplate={(networkId: number): string =>
              `/curated-lists/${networkId}/edit`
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
            onSubmit={handleUpdateCollection}
            initialData={collectionData}
            networkId={parseInt(params.networkId)}
          />
          <Text mt={4} color={'red'}>
            {error}
          </Text>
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
            {'Curations'}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>
          <BreadcrumbLink href="" mr={2}>
            Edit
          </BreadcrumbLink>
          <WalletNetworkSelectorButton
            currentNetwork={parseInt(params.networkId)}
            urlTemplate={(networkId: number): string =>
              `/curated-lists/${networkId}/edit`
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
        <SignInBox boxText={'Sign in to edit the hashlist'} />
      </Flex>
    </>
  );
}
