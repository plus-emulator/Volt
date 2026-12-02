import {
    AddLinkEventTracker,
    CollectibleWalletAddressesMessageEvent,
    CollectorScoreMessageEvent,
    GetCollectibleWalletAddressesMessageComposer,
    GetCollectorScoreMessageComposer,
    ILinkEventTracker,
    NftStorePurchaseResultMessageEvent,
    RemoveLinkEventTracker
} from '@volt/renderer';
import { FC, useEffect } from 'react';
import { GetCollectibleProductName, LocalizeText, NotificationBubbleType, SendMessageComposer } from '../../api';
import stampLarge from '../../assets/images/collectibles/collectables-icon-curator-stamp-large.png';
import { useMessageEvent, useNotification } from '../../hooks';
import { useCollectiblesHubStore } from '../../state';
import { resetStores } from '../../state/resetStores';

const open = () => {
    const store = useCollectiblesHubStore.getState();

    // CollectiblesView constructor: requestWalletAddresses.
    if (store.hubWindow === 'none' && !store.isRequestingWallets) {
        store.setRequestingWallets(true);
        SendMessageComposer(new GetCollectibleWalletAddressesMessageComposer());
    }

    store.setHubWindow('shown');
};

/** Work the collectibles hub does for others: its link, the wallets, the collector score and the purchase answer. It runs also when a theme replaces the hub. */
export const CollectiblesHubJobs: FC<{}> = () => {
    const activation = useCollectiblesHubStore((state) => state.activation);
    const { simpleAlert = null, showSingleBubble = null } = useNotification();

    // setActiveWalletIndex asks for the score after the tabs got the new wallet. The job runs before the window,
    // so the request waits until the effects of the window and its tabs have run.
    useEffect(() => {
        if (!activation.seq || activation.wallet === null) return;

        queueMicrotask(() => SendMessageComposer(new GetCollectorScoreMessageComposer(activation.wallet)));
    }, [activation]);

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length >= 2 && parts[1] === 'open') open();
            },
            eventUrlPrefix: 'collectibles/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useMessageEvent<CollectibleWalletAddressesMessageEvent>(CollectibleWalletAddressesMessageEvent, (event) => {
        const store = useCollectiblesHubStore.getState();

        if (store.hubWindow === 'none') return;

        const parser = event.getParser();
        const next = { addresses: parser.walletAddresses, stardust: parser.stardustWalletAddress };

        store.setRequestingWallets(false);
        store.setWallets(next);
        store.setActiveWalletIndex(next.addresses, 0);
    });

    useMessageEvent<CollectorScoreMessageEvent>(CollectorScoreMessageEvent, (event) => {
        const store = useCollectiblesHubStore.getState();

        if (store.hubWindow === 'none') return;

        const parser = event.getParser();

        store.setScore({ score: parser.score, highestScore: parser.highestScore, level: parser.level });
    });

    // HabboCatalog.onNftStorePurchase
    useMessageEvent<NftStorePurchaseResultMessageEvent>(NftStorePurchaseResultMessageEvent, (event) => {
        const store = useCollectiblesHubStore.getState();
        const purchase = store.purchase;

        if (event.getParser().result === 1) {
            simpleAlert?.(LocalizeText('notification.nft.purchase.error'), null, null, null, LocalizeText('catalog.alert.purchaseerror.title'));
        } else if (purchase) {
            const productName = GetCollectibleProductName(purchase.offer.productInfo);

            showSingleBubble?.(LocalizeText('notifications.text.purchase.ok', ['productName'], [productName]), NotificationBubbleType.INFO, stampLarge);
            SendMessageComposer(new GetCollectorScoreMessageComposer(store.activation.wallet));
        }

        store.closePurchase();
    });

    useEffect(() => () => resetStores(useCollectiblesHubStore), []);

    return null;
};
