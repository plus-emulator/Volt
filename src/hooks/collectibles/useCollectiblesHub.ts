import { PurchaseNftStoreOfferMessageComposer } from '@volt/renderer';
import { useCallback } from 'react';
import { GetActivityPointName, LocalizeText, SendMessageComposer } from '../../api';
import { useCollectiblesHubStore } from '../../state/collectiblesHubStore';
import { useNotification } from '../notification';

export type { CollectiblesWalletActivation, CollectiblesWallets, CollectorScore } from '../../state/collectiblesHubStore';

export const STARDUST_WALLET_DISPLAY_NAME = 'Collector Wallet';

/** CollectiblesView: reads the hub state from `useCollectiblesHubStore`. The link and the packets are in the collectibles hub job. */
export const useCollectiblesHub = () => {
    const hubWindow = useCollectiblesHubStore((state) => state.hubWindow);
    const hide = useCollectiblesHubStore((state) => state.hide);
    const wallets = useCollectiblesHubStore((state) => state.wallets);
    const activation = useCollectiblesHubStore((state) => state.activation);
    const score = useCollectiblesHubStore((state) => state.score);
    const purchase = useCollectiblesHubStore((state) => state.purchase);
    const isPurchasing = useCollectiblesHubStore((state) => state.isPurchasing);
    const showPurchase = useCollectiblesHubStore((state) => state.showPurchase);
    const closePurchase = useCollectiblesHubStore((state) => state.closePurchase);
    const setActiveWalletIndex = useCollectiblesHubStore((state) => state.setActiveWalletIndex);
    const { simpleAlert = null } = useNotification();

    // PurchaseConfirmationDialog.onBuyButtonClick: the buttons stay disabled until the server answers.
    const confirmPurchase = () => {
        if (!purchase || isPurchasing) return;

        useCollectiblesHubStore.getState().setPurchasing(true);

        SendMessageComposer(new PurchaseNftStoreOfferMessageComposer(purchase.offer.productCode, purchase.wallet));
    };

    // HabboCatalog.showNotEnoughActivityPointsAlert
    const alertNotEnoughActivityPoints = useCallback((type: number) => {
        const currencyName = GetActivityPointName(type);

        simpleAlert?.(
            LocalizeText('catalog.alert.notenough.activitypoints.description', ['currencyname'], [currencyName]),
            null,
            null,
            null,
            LocalizeText('catalog.alert.notenough.activitypoints.title', ['currencyname'], [currencyName])
        );
    }, [simpleAlert]);

    const selectWallet = useCallback((index: number) => {
        if (wallets) setActiveWalletIndex(wallets.addresses, index);
    }, [setActiveWalletIndex, wallets]);

    return { hubWindow, hide, wallets, activation, score, selectWallet, purchase, isPurchasing, showPurchase, closePurchase, confirmPurchase, alertNotEnoughActivityPoints };
};
