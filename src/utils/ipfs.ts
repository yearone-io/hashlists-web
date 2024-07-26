const axios = require('axios');
const FormData = require('form-data');
const PINATA_API_KEY = process.env.NEXT_PUBLIC_PINATA_API_KEY;

export const pinFileToIPFS = async (fileName: string, blob: string) => {
  const formData = new FormData();

  formData.append('file', blob);

  const pinataMetadata = JSON.stringify({
    name: fileName,
  });
  formData.append('pinataMetadata', pinataMetadata);

  const pinataOptions = JSON.stringify({
    cidVersion: 0,
  });
  formData.append('pinataOptions', pinataOptions);

  try {
    const res = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        maxBodyLength: 'Infinity',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${PINATA_API_KEY}`,
        },
      }
    );
    console.log(res.data);
  } catch (error) {
    console.log(error);
  }
};
