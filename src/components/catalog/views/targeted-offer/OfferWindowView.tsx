import { TargetedOfferData } from '@volt/renderer';
import { FC } from 'react';
import { GetConfigurationValue, LocalizeText, OpenUrl, SanitizeHtml, useVoltLayout } from '../../../../api';
import { LayoutCurrencyIcon, useTintedFrame, VoltCardContentView, VoltCardHeaderView, VoltCardView } from '../../../../common';
import { AirSkinButton } from '../../../../common/air/AirSkinButton';
import { usePurse } from '../../../../hooks';
import { OfferPicture } from './OfferPicture';
import { localizeOfferText, offerTimeLeft } from './OfferTime';

const DEFAULT_IMAGE = 'targetedoffers/offer_default.png';
const DIAMONDS = 5;
const MAX_QUANTITY = 999;
const BUTTON_HEIGHT = 30;
const PHONE_BUTTON_HEIGHT = 44;

interface OfferWindowViewProps {
    offer: TargetedOfferData;
    left: number;
    secondsLeft: number;
    quantity: number;
    onQuantity: (quantity: number) => void;
    onBuy: () => void;
    onMinimize: () => void;
}

/** The targeted offer window (targeted_offer_dialog). Closing it minimizes the offer to its bubble. */
export const OfferWindowView: FC<OfferWindowViewProps> = ({ offer, left, secondsLeft, quantity, onQuantity, onBuy, onMinimize }) => {
    const { getCurrencyAmount } = usePurse();
    const frameStyle = useTintedFrame(0x418db0);
    const buttonHeight = useVoltLayout().startsWith('phone') ? PHONE_BUTTON_HEIGHT : BUTTON_HEIGHT;
    const title = localizeOfferText(offer.title, left);
    const canAfford =
        getCurrencyAmount(-1) >= offer.priceInCredits * quantity && getCurrencyAmount(offer.activityPointType) >= offer.priceInActivityPoints * quantity;
    const canBuy = canAfford && quantity >= 1 && quantity <= left;
    const shopUrl = GetConfigurationValue<string>('web.shop.relativeUrl', '');
    const hasPoints = offer.priceInActivityPoints > 0;
    const timeLeftText = LocalizeText('targeted.offer.timeleft');
    const [timeBefore, timeAfter = ''] = timeLeftText.split('%timeleft%');

    const changeQuantity = (value: string) => {
        const next = parseInt(value, 10);

        if ((next === 0 && value !== '') || next > MAX_QUANTITY || next > left) return;

        onQuantity(Number.isNaN(next) ? 0 : next);
    };

    return (
        <VoltCardView
            classNames={['volt-targeted-offer']}
            frameStyle={3}
            isResizable={false}
            style={frameStyle}
            theme="primary-slim"
            touchPresentation="dialog"
            uniqueKey="targeted-offer"
            windowName="targeted-offer"
        >
            <VoltCardHeaderView headerText={title} onCloseClick={onMinimize} />
            <VoltCardContentView classNames={['volt-targeted-offer__content']} overflow="visible">
                <div className="volt-targeted-offer__text">
                    <h2 className="volt-targeted-offer__title">{title}</h2>
                    <div
                        className="volt-targeted-offer__description"
                        dangerouslySetInnerHTML={{ __html: SanitizeHtml(localizeOfferText(offer.description, left)) }}
                    />
                </div>
                <div className="volt-targeted-offer__price">
                    <div className="volt-targeted-offer__price-label">{LocalizeText('targeted.offer.price.label')}</div>
                    <div className="volt-targeted-offer__price-credits">
                        {offer.priceInCredits * quantity}
                        <LayoutCurrencyIcon type={-1} />
                    </div>
                    <div className="volt-targeted-offer__price-points">
                        <div className="volt-targeted-offer__price-plus">+</div>
                        {hasPoints ? offer.priceInActivityPoints * quantity : 0}
                        <LayoutCurrencyIcon type={hasPoints ? offer.activityPointType : DIAMONDS} />
                    </div>
                </div>
                <OfferPicture className="volt-targeted-offer__illustration" path={offer.imageUrl || DEFAULT_IMAGE} />
                <div className="volt-targeted-offer__footer">
                    <div className="volt-targeted-offer__status">{canAfford ? '' : LocalizeText('targeted.offer.not.enough.credits')}</div>
                    <div className="volt-targeted-offer__buttons">
                        {left > 1 && (
                            <label className="volt-targeted-offer__quantity">
                                <span>{LocalizeText('catalog.bundlewidget.quantity')}</span>
                                <input
                                    inputMode="numeric"
                                    value={quantity > 0 ? quantity : ''}
                                    onChange={(event) => changeQuantity(event.target.value.replace(/\D/g, ''))}
                                />
                            </label>
                        )}
                        {!canAfford && shopUrl && (
                            <AirSkinButton
                                caption={LocalizeText('targeted.offer.button.credits')}
                                height={buttonHeight}
                                kind="shiny-thick-green"
                                skinColor={0x4faf4f}
                                widthMin={189}
                                onClick={() => OpenUrl(shopUrl)}
                            />
                        )}
                        <AirSkinButton
                            caption={LocalizeText('targeted.offer.button.buy')}
                            disabled={!canBuy}
                            height={buttonHeight}
                            kind="shiny-thick-green"
                            skinColor={0x4faf4f}
                            widthMin={172}
                            onClick={onBuy}
                        />
                    </div>
                </div>
                {offer.expirationTime > 0 && (
                    <div className="volt-targeted-offer__time-left">
                        <div>{timeBefore.trim()}</div>
                        <strong>{offerTimeLeft(secondsLeft)}</strong>
                        <div>{timeAfter.trim()}</div>
                    </div>
                )}
            </VoltCardContentView>
        </VoltCardView>
    );
};
