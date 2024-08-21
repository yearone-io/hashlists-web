import supportedNetworks from '@/constants/SupportedNetworks.json';
const axios = require('axios');
const FormData = require('form-data');
const PINATA_API_KEY = process.env.NEXT_PUBLIC_PINATA_API_KEY;
const PINATA_API_SECRET = process.env.NEXT_PUBLIC_PINATA_API_SECRET;

export const pinFileToIPFS = async (fileName: string, file: File) => {
  const data = new FormData();
  data.append('title', file.name);
  data.append('file', file);

  try {
    const res = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      data,
      {
        maxContentLength: 'Infinity',
        headers: {
          'Content-Type': `multipart/form-data; boundary=${data._boundary}`,
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_API_SECRET,
          path: fileName,
        },
      }
    );
    return res.data.IpfsHash;
  } catch (error) {
    console.log(error);
  }
};

export const pintJsonToIpfs = async (data: string) => {
  try {
    const res = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      data,
      {
        headers: {
          'Content-Type': 'application/json',
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_API_SECRET,
        },
      }
    );
    return res.data.IpfsHash;
  } catch (error) {
    console.log(error);
  }
};

export async function getImageFromIPFS(ipfsUrl: string, chainId: number | undefined): Promise<string> {
  // Replace the 'ipfs://' prefix with the IPFS gateway URL
  const currentNetwork = supportedNetworks.find(
    net => Number(net.chainId) === chainId
  );
  const gatewayUrl = ipfsUrl.replace('ipfs://', currentNetwork ? `${currentNetwork.ipfsGateway}/` : 'https://ipfs.io/ipfs/');

  try {
      const response = await fetch(gatewayUrl);
      if (!response.ok) {
          throw new Error(`Failed to fetch image: ${response.statusText}`);
      }

      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);
      
      return imageUrl;
  } catch (error) {
      console.error('Error fetching image from IPFS:', error);
      return '';
  }
}
