import { TargetedOfferData } from '@volt/renderer';
import { FriendlyTime, LocalizeText } from '../../../../api';

// The offer leaves the screen 10 seconds before the server ends it.
export const offerSecondsLeft = (offer: TargetedOfferData, now: number): number => Math.max(0, Math.floor((offer.expirationTime - now) / 1000 - 10));

/** An offer without an end time never expires. */
export const isOfferExpired = (offer: TargetedOfferData, now: number): boolean => offer.expirationTime > 0 && offerSecondsLeft(offer, now) === 0;

const twoDigits = (value: number) => (value < 10 ? `0${value}` : `${value}`);

export const offerTimeLeft = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);

    if (hours > 24) return FriendlyTime.format(seconds, '', 1);

    if (hours > 0) return FriendlyTime.getLocalization('friendlytime.hours.short', hours);

    return `${twoDigits(Math.floor(seconds / 60))}:${twoDigits(seconds % 60)}`;
};

/** Offer texts are localization keys or plain text, and may name the items the user can still buy. */
export const localizeOfferText = (text: string, left: number): string => {
    const localized = text ? LocalizeText(text) || text : '';

    return localized.replace('%itemsleft%', left.toString());
};
