import { useEthereum } from "@/contexts/EthereumContext";
import { createNewCuratedList } from "@/services/HashlistProtocolService";
import { Button } from "@chakra-ui/react";

/**
 * Displays the contents of the landing page within the app.
 */
export default function Home() {
  const { provider } = useEthereum();

  const onCreateNewCuratedList = async () => {
    await createNewCuratedList(provider);
  }
  
  return (
    <main className="flex flex-col items-center justify-between px-16 pb-4 pt-6">
      <div className="my-10">{/* COMPONENT */}
        <Button colorScheme="blue" size="lg" onClick={onCreateNewCuratedList}>Create list</Button>
      </div>
      <div></div>
    </main>
  );
}
