import type { CollectiblesPurchase } from '../api';
import { createVoltStore } from './createVoltStore';

/** The hub window's lifetime: CollectiblesController builds the view on the first open and only hides it on close. */
export type CollectiblesHubWindowPhase = 'none' | 'shown' | 'hidden';

/** CollectibleWalletAddresses: the Collector (stardust) wallet and every wallet in order. */
export interface CollectiblesWallets {
    addresses: string[];
    stardust: string;
}

/** Every setActiveWalletIndex call that changes the wallet. `seq` lets tabs react to each one, like the AS setters. */
export interface CollectiblesWalletActivation {
    wallet: string;
    seq: number;
}

export interface CollectorScore {
    score: number;
    highestScore: number;
    level: number | null;
}

/** CollectiblesController + CollectiblesView: the window, the wallets, the active wallet, the collector score and the open purchase. */
interface CollectiblesHubState {
    hubWindow: CollectiblesHubWindowPhase;
    wallets: CollectiblesWallets;
    activation: CollectiblesWalletActivation;
    score: CollectorScore;
    /** HabboCatalog's purchase confirmation for an NftStorePurchaseOffer (var_70). */
    purchase: CollectiblesPurchase;
    isPurchasing: boolean;
    /** The wallet addresses were asked for and have not arrived yet. */
    isRequestingWallets: boolean;
    setHubWindow: (hubWindow: CollectiblesHubWindowPhase) => void;
    hide: () => void;
    setWallets: (wallets: CollectiblesWallets) => void;
    /** CollectiblesView.setActiveWalletIndex */
    setActiveWalletIndex: (addresses: string[], index: number) => void;
    setScore: (score: CollectorScore) => void;
    setRequestingWallets: (isRequestingWallets: boolean) => void;
    setPurchasing: (isPurchasing: boolean) => void;
    showPurchase: (purchase: CollectiblesPurchase) => void;
    closePurchase: () => void;
}

export const useCollectiblesHubStore = createVoltStore<CollectiblesHubState>()((set, get) => ({
    hubWindow: 'none',
    wallets: null,
    activation: { wallet: null, seq: 0 },
    score: { score: 0, highestScore: 0, level: null },
    purchase: null,
    isPurchasing: false,
    isRequestingWallets: false,
    setHubWindow: (hubWindow: CollectiblesHubWindowPhase) => set({ hubWindow }),
    hide: () => {
        if (get().hubWindow !== 'none') set({ hubWindow: 'hidden' });
    },
    setWallets: (wallets: CollectiblesWallets) => set({ wallets }),
    setActiveWalletIndex: (addresses: string[], index: number) => {
        if (addresses.length > 0 && (index < 0 || index >= addresses.length || addresses[index] === get().activation.wallet)) return;

        const wallet = addresses.length > 0 ? addresses[index] : null;

        set((state) => ({ activation: { wallet, seq: state.activation.seq + 1 } }));
    },
    setScore: (score: CollectorScore) => set({ score }),
    setRequestingWallets: (isRequestingWallets: boolean) => set({ isRequestingWallets }),
    setPurchasing: (isPurchasing: boolean) => set({ isPurchasing }),
    showPurchase: (purchase: CollectiblesPurchase) => set({ isPurchasing: false, purchase }),
    closePurchase: () => set({ isPurchasing: false, purchase: null })
}));
