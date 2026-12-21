import {
    GetNextTargetedOfferComposer,
    PurchaseTargetedOfferComposer,
    SetTargetedOfferStateComposer,
    TargetedOfferData,
    TargetedOfferEvent,
    TargetedOfferNotFoundEvent
} from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import { SendMessageComposer } from '../../../../api';
import { useMessageEvent } from '../../../../hooks';
import { OfferBubbleView } from './OfferBubbleView';
import { OfferConfirmView } from './OfferConfirmView';
import { offerSecondsLeft } from './OfferTime';
import { OfferWindowView } from './OfferWindowView';
import './TargetedOfferView.css';

const STATE_OPEN = 1;
const STATE_MINIMIZED = 4;

type OfferPanel = 'window' | 'bubble' | 'confirm';

interface ShownOffer {
    data: TargetedOfferData;
    left: number;
    panel: OfferPanel;
}

/** One targeted offer at a time: its window, its bubble beside the purse, or its purchase confirmation. */
export const OfferView: FC<{}> = () => {
    const [offer, setOffer] = useState<ShownOffer>(null);
    const [quantity, setQuantity] = useState(1);
    const [now, setNow] = useState(() => Date.now());

    const show = (data: TargetedOfferData, left: number, panel: OfferPanel) => {
        if (panel === 'window' && offerSecondsLeft(data, Date.now()) === 0) return;

        if (panel !== 'confirm') SendMessageComposer(new SetTargetedOfferStateComposer(data.id, panel === 'window' ? STATE_OPEN : STATE_MINIMIZED));

        setOffer({ data, left, panel });
    };

    useMessageEvent<TargetedOfferEvent>(TargetedOfferEvent, (event) => {
        const data = event.getParser().data;

        setQuantity(1);
        show(data, data.purchaseLimit, data.trackingState === STATE_MINIMIZED ? 'bubble' : 'window');
    });

    useMessageEvent<TargetedOfferNotFoundEvent>(TargetedOfferNotFoundEvent, () => setOffer(null));

    useEffect(() => {
        SendMessageComposer(new GetNextTargetedOfferComposer());
    }, []);

    const expires = offer?.data.expirationTime > 0;

    useEffect(() => {
        if (!expires) return;

        const timer = setInterval(() => setNow(Date.now()), 1000);

        return () => clearInterval(timer);
    }, [expires]);

    if (!offer) return null;

    const secondsLeft = offerSecondsLeft(offer.data, now);

    if (expires && secondsLeft === 0) return null;

    const buy = () => {
        const left = offer.left - quantity;

        SendMessageComposer(new PurchaseTargetedOfferComposer(offer.data.id, quantity));
        setQuantity(1);

        if (left > 0) show(offer.data, left, 'bubble');
        else setOffer(null);
    };

    const props = { offer: offer.data, left: offer.left, secondsLeft };

    switch (offer.panel) {
        case 'window':
            return (
                <OfferWindowView
                    {...props}
                    quantity={quantity}
                    onBuy={() => show(offer.data, offer.left, 'confirm')}
                    onMinimize={() => show(offer.data, offer.left, 'bubble')}
                    onQuantity={setQuantity}
                />
            );
        case 'confirm':
            return <OfferConfirmView {...props} quantity={quantity} onBuy={buy} onCancel={() => show(offer.data, offer.left, 'window')} />;
        default:
            return <OfferBubbleView {...props} onOpen={() => show(offer.data, offer.left, 'window')} />;
    }
};
