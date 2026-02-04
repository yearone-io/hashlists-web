import { ethers } from 'ethers';
import { getNetwork } from '@/utils/utils';

type ProviderCache = Map<number, ethers.JsonRpcProvider>;

const providers: ProviderCache = new Map();
const providerUrls: Map<number, string> = new Map();

// Limit concurrent RPC calls per network to avoid provider rate limits.
const MAX_CONCURRENT_CALLS = 3;
const limiterState: Record<number, { active: number; queue: (() => void)[] }> = {};

const rpcSupportsBatching = (rpcUrl: string): boolean => {
  // Lukso/thirdweb endpoints misbehave on JSON-RPC batches; disable batching globally for safety.
  // Add allow‑listed RPCs here if you confirm they support batch requests reliably.
  return false;
};

export const getRpcProvider = (networkId: number): ethers.JsonRpcProvider => {
  const network = getNetwork(networkId);
  const supportsBatch = rpcSupportsBatching(network.rpcUrl);

  const cached = providers.get(networkId) as any;
  if (cached) {
    const cachedUrl = providerUrls.get(networkId);
    if (cachedUrl !== network.rpcUrl) {
      providers.delete(networkId);
      providerUrls.delete(networkId);
    } else {
      // If batching capability changed (e.g., code update), recreate provider.
      const cachedMaxCount = (cached as any)._batchMaxCount;
      if ((supportsBatch && cachedMaxCount === 1) || (!supportsBatch && cachedMaxCount !== 1)) {
        providers.delete(networkId);
      } else {
        return cached;
      }
    }
  }
  const batching = supportsBatch
    ? {
        // Enable batching only when the RPC endpoint supports it.
        batchMaxCount: 50,
        batchMaxSize: 1024 * 256, // 256kb
        batchStallTime: 25,
      }
    : {
        // Disable batching by forcing single-call batches.
        batchMaxCount: 1,
        batchStallTime: 0,
      };

  const provider = new ethers.JsonRpcProvider(network.rpcUrl, networkId, {
    staticNetwork: ethers.Network.from(networkId),
    ...batching,
  });

  providers.set(networkId, provider);
  providerUrls.set(networkId, network.rpcUrl);
  return provider;
};

export const withRpcLimiter = async <T>(
  networkId: number,
  fn: () => Promise<T>
): Promise<T> => {
  if (!limiterState[networkId]) {
    limiterState[networkId] = { active: 0, queue: [] };
  }

  const state = limiterState[networkId];

  if (state.active >= MAX_CONCURRENT_CALLS) {
    await new Promise<void>(resolve => state.queue.push(resolve));
  }

  state.active += 1;

  try {
    return await fn();
  } finally {
    state.active -= 1;
    const next = state.queue.shift();
    if (next) next();
  }
};
