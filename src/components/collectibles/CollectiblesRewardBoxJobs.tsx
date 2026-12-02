import { GetSessionDataManager, NftRewardBoxResultMessageEvent, NftRewardBoxStateMessageEvent } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { GetCollectibleProductName, LocalizeText, NotificationBubbleType, NotificationNftOpening } from '../../api';
import stampLarge from '../../assets/images/collectibles/collectables-icon-curator-stamp-large.png';
import { useMessageEvent, useNotification } from '../../hooks';
import { useCollectiblesRewardBoxStore } from '../../state';
import { resetStores } from '../../state/resetStores';

/**
 * CollectiblesController.onRedeemLootBoxStateEvent / onRedeemLootBoxResultEvent: own rewards go to the reward queue, others'
 * openings and errors show a bubble. It runs also when a theme replaces the reward box.
 */
export const CollectiblesRewardBoxJobs: FC<{}> = () => {
    const { showSingleBubble = null } = useNotification();

    useMessageEvent<NftRewardBoxStateMessageEvent>(NftRewardBoxStateMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.start || !parser.reward) return;

        if (GetSessionDataManager().userId === parser.openerAvatarId) {
            useCollectiblesRewardBoxStore.getState().addReward(parser.reward);

            return;
        }

        const text = LocalizeText('collectibles.reward_box.notif.desc', ['name', 'item'], [LocalizeText('generic.someone'), GetCollectibleProductName(parser.reward)]);
        const opening: NotificationNftOpening = { product: parser.reward, rarity: parser.reward.rarity };

        showSingleBubble?.(text, NotificationBubbleType.NFT_OPENING, null, null, '', opening);
    });

    useMessageEvent<NftRewardBoxResultMessageEvent>(NftRewardBoxResultMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.fail) showSingleBubble?.(LocalizeText('generic.error'), NotificationBubbleType.INFO, stampLarge);
        if (parser.notInStarDustWallet) showSingleBubble?.(LocalizeText('collectibles.reward_box.wrong_wallet'), NotificationBubbleType.INFO, stampLarge);
    });

    useEffect(() => () => resetStores(useCollectiblesRewardBoxStore), []);

    return null;
};
