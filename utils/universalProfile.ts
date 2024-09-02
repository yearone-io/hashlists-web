import { ERC725, ERC725JSONSchema } from '@erc725/erc725.js';
import lsp3ProfileSchema from '@erc725/erc725.js/schemas/LSP3ProfileMetadata.json';
import { LSP3ProfileMetadata } from '@lukso/lsp3-contracts';
import { IPFS_GATEWAY } from '@/constants/constants';

export interface IProfileBasicInfo {
  upName: string | null;
  avatar: string | null;
}

export const getProfileBasicInfo = async (
  contributor: string,
  rpcUrl: string
): Promise<IProfileBasicInfo> => {
  let upName = null,
    avatar = null;
  try {
    const profileData = await getProfileData(contributor, rpcUrl);

    if (profileData) {
      if (profileData.profileImage && profileData.profileImage.length > 0) {
        avatar = `${IPFS_GATEWAY}/${profileData.profileImage[0].url.replace('ipfs://', '')}`;
      }
      upName = profileData.name;
    }
  } catch (error) {
    console.error('Error fetching profile data for', contributor, error);
  } finally {
    return { upName, avatar };
  }
};

const getProfileData = async (
  universalProfileAddress: string,
  rpcUrl: string
): Promise<LSP3ProfileMetadata> => {
  const erc725js = new ERC725(
    lsp3ProfileSchema as ERC725JSONSchema[],
    universalProfileAddress,
    rpcUrl,
    {
      ipfsGateway: IPFS_GATEWAY,
    }
  );

  const profileData = await erc725js.fetchData('LSP3Profile');
  return (profileData!.value as { LSP3Profile: Record<string, any> })
    .LSP3Profile as LSP3ProfileMetadata;
};
