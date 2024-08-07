import { ERC725 } from '@erc725/erc725.js';
import LSP4DigitalAsset from '@erc725/erc725.js/schemas/LSP4DigitalAsset.json';

/**
 * Create a new curated list
 */
export const createNewCuratedList = async () => {
    const hashlistContract = new ethers.Contract(
        curatedListAddress,
        curatedListAbi,
        provider.getSigner()
    );
    const erc725 = new ERC725(LSP4DigitalAsset, '', '', {});
    console.log('✨ Minting new NFT...');
    const curatedListEncodeMetadata = erc725.encodeData([
      {
        keyName: 'LSP4Metadata',
        value: {
          json: CuratedListMetadata,
          url: lsp8CollectionMetadataCID,
        },
      },
    ]);
  
    const tx = await hashlistContract.mint(
      'Curated list test',
      'CLT',
      curator,
      curatedListEncodeMetadata.values[0],
    );
    const receipt = await tx.wait();
}
