import { TargetedOfferData } from '@volt/renderer';
import { FC } from 'react';
import { GetConfigurationValue, IPurchasableOffer } from '../../../../api';
import { CatalogPurchaseConfirmView } from '../CatalogPurchaseConfirmView';
import { localizeOfferText } from './OfferTime';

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
    const iconUrl = offer.iconImageUrl ? GetConfigurationValue<string>('image.library.url', '') + offer.iconImageUrl : null;

    return (
        <CatalogPurchaseConfirmView
            offer={purchasable}
            preview={iconUrl ? <img alt="" src={iconUrl} /> : null}
            quantity={quantity}
            onCancel={onCancel}
            onConfirm={onBuy}
        />
    );
};
