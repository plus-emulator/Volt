import { FC, useRef } from 'react';
import { localizeWithFallback } from '../../../api';
import creditsIcon from '../../../assets/images/purse/air/credits.png';
import diamondIcon from '../../../assets/images/purse/air/diamond.png';
import ducketsIcon from '../../../assets/images/purse/air/duckets.png';
import { getAmountForms, useFittingAmounts } from '../../../hooks';

interface CompactPurseViewProps {
    credits: number;
    /** Null when the hotel does not show the currency. */
    duckets: number | null;
    diamonds: number | null;
    short: boolean;
    isOpen: boolean;
    onToggle: () => void;
}

const getPurseWidth = (element: HTMLElement) => {
    const { clientWidth } = element.parentElement;
    const { paddingLeft, paddingRight } = getComputedStyle(element.parentElement);

    return clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
};

/** The purse of the phone layouts: one row that opens the full purse. */
export const CompactPurseView: FC<CompactPurseViewProps> = ({ credits, duckets, diamonds, short, isOpen, onToggle }) => {
    const purseRef = useRef<HTMLButtonElement>(null);
    const currencies = [
        { name: 'credits', amount: credits, icon: creditsIcon },
        { name: 'duckets', amount: duckets, icon: ducketsIcon },
        { name: 'diamonds', amount: diamonds, icon: diamondIcon }
    ].filter(({ amount }) => amount !== null);
    const texts = useFittingAmounts(
        purseRef,
        currencies.map(({ amount }) => getAmountForms(amount, amount.toLocaleString(), short)),
        getPurseWidth
    );

    return (
        <button
            ref={purseRef}
            type="button"
            className="volt-purse-compact"
            aria-expanded={isOpen}
            aria-label={localizeWithFallback('purse_coins', 'Credits')}
            onClick={onToggle}
        >
            {currencies.map(({ name, icon }, index) => (
                <span key={name} className={`volt-purse-compact__currency volt-purse-compact__currency--${name}`}>
                    <span data-amount className="volt-purse-compact__amount">
                        {texts[index]}
                    </span>
                    <img src={icon} alt="" />
                </span>
            ))}
        </button>
    );
};
