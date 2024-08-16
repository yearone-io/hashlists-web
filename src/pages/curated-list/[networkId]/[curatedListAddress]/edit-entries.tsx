import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Box, Flex, Heading, useToast } from '@chakra-ui/react';
import { creationSteps, validNetworkIds } from '@/pages/utils';
import Error from 'next/error';
import { BrowserProvider, Eip1193Provider } from 'ethers';
import { useWeb3ModalProvider } from '@web3modal/ethers/react';
import {
  getAssetBasicInfo,
  ILSP8Asset,
} from '@/services/HashlistsProtocolService';
import FormStepper from '@/components/FormStepper';
import CuratedListCard from '@/components/CuratedListCard';

// todo validate creator

const EditCuratedList: React.FC = () => {
  const router = useRouter();
  const { networkId, curatedListAddress } = router.query;
  const [isLoadingCuratedList, setIsLoadingCuratedList] =
    useState<boolean>(true);
  const [asset, setAsset] = useState<ILSP8Asset | null>(null);
  const urlNetworkId = parseInt(networkId as string);
  const toast = useToast();

  useEffect(() => {
    const fetchCuratedList = async () => {
      setIsLoadingCuratedList(true);
      if (urlNetworkId && curatedListAddress) {
        try {
          const curatedListData = await getAssetBasicInfo(
            urlNetworkId,
            curatedListAddress as string
          );
          setAsset(curatedListData);
          console.log('curatedListData', curatedListData);
          setIsLoadingCuratedList(false);
        } catch (error) {
          console.error('Error fetching curated list', error);
          setIsLoadingCuratedList(false);
          toast({
            title: 'Error fetching curated list',
            description: error.message,
            status: 'error',
            duration: 9000,
            isClosable: true,
          });
        }
      }
    };

    fetchCuratedList();
  }, [urlNetworkId, curatedListAddress, toast]);

  const renderCuratedList = () => {
    if (isLoadingCuratedList) {
      return <Box>Loading...</Box>;
    } else if (asset) {
      return <CuratedListCard asset={asset} />;
    } else {
      return <Box>Curated list not found</Box>;
    }
  };

  if (urlNetworkId && !validNetworkIds.includes(urlNetworkId)) {
    return <Error statusCode={404} />;
  }

  return (
    <Flex
      display="flex"
      w={'100%'}
      py={6}
      px={'50px'}
      flexDirection={'column'}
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
        <FormStepper steps={creationSteps} activeStep={1} />
      </Flex>
      {renderCuratedList()}
    </Flex>
  );
};

export default EditCuratedList;
