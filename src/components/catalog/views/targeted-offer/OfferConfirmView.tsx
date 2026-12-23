import { TargetedOfferData } from '@volt/renderer';
import { FC } from 'react';
import { IPurchasableOffer } from '../../../../api';
import { CatalogPurchaseConfirmView } from '../CatalogPurchaseConfirmView';
import { OfferPicture } from './OfferPicture';
import { localizeOfferText } from './OfferTime';

const PICTURE = 'targetedoffers/coins_diamonds_icon.png';

interface OfferConfirmViewProps {
    offer: TargetedOfferData;
    left: number;
    quantity: number;
    onBuy: () => void;
    onCancel: () => void;
}

/** Confirms a targeted offer purchase with the catalog's purchase confirmation. */
export const OfferConfirmView: FC<OfferConfirmViewProps> = ({ offer, left, quantity, onBuy, onCancel }) => {
    const purchasable: IPurchasableOffer = {
        activate: () => undefined,
        clubLevel: 0,
        page: null,
        offerId: offer.id,
        localizationId: offer.identifier,
        priceInCredits: offer.priceInCredits,
        priceInActivityPoints: offer.priceInActivityPoints,
        activityPointType: offer.activityPointType,
        giftable: false,
        product: null,
        pricingModel: '',
        priceType: '',
        bundlePurchaseAllowed: false,
        isRentOffer: false,
        badgeCode: '',
        localizationName: localizeOfferText(offer.title, left),
        localizationDescription: '',
        isLazy: false,
        products: [],
        itemIds: '',
        haveOffer: true
    };

    return (
        <CatalogPurchaseConfirmView
            offer={purchasable}
            preview={<OfferPicture path={PICTURE} />}
            quantity={quantity}
            onCancel={onCancel}
            onConfirm={onBuy}
        />
    );
};
