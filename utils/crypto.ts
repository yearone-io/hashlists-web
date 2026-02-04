import { keccak256, toUtf8Bytes } from 'ethers';

export const hashData = (
  data: string | Uint8Array,
  verificationMethod: string
): string => {
  const normalized = verificationMethod.toLowerCase().replace(/\s+/g, '');
  const supported =
    normalized === 'keccak256(bytes)' ||
    normalized === 'keccak256(utf8)' ||
    normalized === 'keccak256(utf-8)';
  if (!supported) {
    throw new Error(`Unsupported verification method: ${verificationMethod}`);
  }

  const bytes = typeof data === 'string' ? toUtf8Bytes(data) : data;
  return keccak256(bytes);
};
