import { ethers } from "ethers";
/**
 * Create a new curated list entry
 */
export const createEntry = async (addressOfEntryId: string) => { 
    
    const curatedListcontract = new ethers.Contract(
        curatedListAddress,
        curatedListAbi,
        provider.getSigner()
      );

    const tx = await curatedListcontract.mint(
        addressOfEntryId
      );
}