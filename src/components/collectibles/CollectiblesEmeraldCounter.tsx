import { FC, useRef } from 'react';
import { LocalizeFormattedNumber } from '../../api';
import { getAmountForms, useFittingAmounts } from '../../hooks/purse';
import { at } from './CollectiblesSkinView';

const getCounterWidth = (element: HTMLElement) => element.offsetWidth;

/** The emerald balance in the Collectibles header. */
export const CollectiblesEmeraldCounter: FC<{ emeralds: number }> = ({ emeralds }) => {
    const counterRef = useRef<HTMLDivElement>(null);
    const [text] = useFittingAmounts(counterRef, [getAmountForms(emeralds)], getCounterWidth);

    return (
        <div ref={counterRef} data-amount className="volt-collectibles-text is-center is-white is-counter" style={at(2, 0, 45, 20)} title={LocalizeFormattedNumber(emeralds)}>
            {text}
        </div>
    );
};
