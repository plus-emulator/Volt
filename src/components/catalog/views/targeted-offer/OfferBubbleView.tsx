import { TargetedOfferData } from '@volt/renderer';
import { FC } from 'react';
import { GetConfigurationValue, LocalizeText } from '../../../../api';
import { localizeOfferText, offerTimeLeft } from './OfferTime';

const DEFAULT_ICON = 'targetedoffers/offer_default_icon.png';

interface OfferBubbleViewProps {
    offer: TargetedOfferData;
    left: number;
    secondsLeft: number;
    onOpen: () => void;
}

/** The minimized targeted offer beside the purse (targetedoffers_minimized). A click opens the offer again. */
export const OfferBubbleView: FC<OfferBubbleViewProps> = ({ offer, left, secondsLeft, onOpen }) => (
    <button className="volt-targeted-offer-bubble pointer-events-auto" type="button" onClick={onOpen}>
        <img
            alt=""
            className="volt-targeted-offer-bubble__icon"
            src={GetConfigurationValue<string>('image.library.url', '') + (offer.iconImageUrl || DEFAULT_ICON)}
        />
        <span className="volt-targeted-offer-bubble__text">
            <span className="volt-targeted-offer-bubble__title">{localizeOfferText(offer.title, left)}</span>
            {offer.expirationTime > 0 && (
                <span className="volt-targeted-offer-bubble__time">
                    {LocalizeText('targeted.offer.minimized.timeleft', ['timeleft'], [offerTimeLeft(secondsLeft)])}
                </span>
            )}
        </span>
    </button>
);
