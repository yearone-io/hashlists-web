import { useEthereum } from '@/contexts/EthereumContext';
import { ERC725 } from '@erc725/erc725.js';
import LSP4DigitalAsset from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';
import { ethers } from "ethers";
import HashlistProtocolCollection from '../abis/HashlistProtocolCollection.json';

const tempLsp8CollectionMetadataCID = 'ipfs://QmcwYFhGP7KBo1a4EvbBxuvDf3jQ2bw1dfMEovATRJZetX';

const tempMetadata = {
    "LSP4Metadata": {
      "name": "Curated list nft test 2",
      "description": "Curated list test description 2",
      "links": [
        {
          "title": "Website",
          "url": "https://yearone.io/portfolio/"
        }
      ],
      "icons": [],
      "images": [
        {
          "width": 1024,
          "height": 974,
          "url": "ipfs://QmS3jF9jsoG6gnyJ7wCeJ4bej2aJEnPSv527UV8KxjBDAA",
          "verification": {
            "method": "keccak256(bytes)",
            "data": "0xdd6b5fb6dc984fda0222fb6f6e96b471c0667b12f03b1e804f7b5e6ab62acdb0"
          }
        }
      ],
      "assets": [],
      "attributes": []
    }
  }

/**
 * Create a new curated list
 */
export const createNewCuratedList = async (
    provider: ethers.BrowserProvider
) => {
    const hashlistContractAddress = '0xA63dBF6Ecf3483043b062e1A6B614aD679cA1A68';
    const signer = await provider?.getSigner();
    const hashlistContract = new ethers.Contract(
        hashlistContractAddress,
        HashlistProtocolCollection,
        signer
    );
    const lsp8CollectionMetadataCID = tempLsp8CollectionMetadataCID;
    const erc725 = new ERC725(LSP4DigitalAsset, '', '', {});
    console.log('✨ Minting new NFT...');
    const curatedListEncodeMetadata = erc725.encodeData([
      {
        keyName: 'LSP4Metadata',
        value: {
          json: tempMetadata,
          url: lsp8CollectionMetadataCID,
        },
      },
    ]);
  
    const tx = await hashlistContract.mint(
      'Curated list test',
      'CLT',
      signer,
      curatedListEncodeMetadata.values[0],
    );
    const receipt = await tx.wait();
    console.log('✨ NFT minted:', receipt.transactionHash);
}
