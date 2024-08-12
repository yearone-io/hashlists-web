import LandingBox from '@/components/LandingBox';
import SignInBox from '@/components/SignInBox';
import { useEthereum } from '@/contexts/EthereumContext';
import { Flex } from '@chakra-ui/react';

/**
 * Displays the contents of the landing page within the app.
 */
export default function Home() {
  const { account } = useEthereum();

  const renderContent = () => {
    return !account ? (
      <Flex
        height="100%"
        w="100%"
        alignContent="center"
        justifyContent="center"
      >
        <SignInBox boxText={'Please sign in to curate a new hashlist'} />
      </Flex>
    ) : (
      <LandingBox />
    );
  };

  return (
    <main className="flex flex-col items-center justify-between px-16 pb-4 pt-6">
      <div>{renderContent()}</div>
    </main>
  );
}
