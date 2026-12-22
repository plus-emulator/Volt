import { CreateLinkEvent } from '@volt/renderer';
import { FC, useCallback, useRef } from 'react';
import { CatalogPageName, GetConfigurationValue, LocalizeFormattedNumber, localizeWithFallback, OpenUrl } from '../../../api';
import creditsIcon from '../../../assets/images/purse/air/credits.png';
import diamondIcon from '../../../assets/images/purse/air/diamond.png';
import ducketsIcon from '../../../assets/images/purse/air/duckets.png';
import { LayoutCurrencyIcon } from '../../../common';
import { getAmountForms, useFittingAmounts } from '../../../hooks';

interface CurrencyViewProps {
    type: number;
    amount: number;
    short: boolean;
}

const AIR_PURSE_ICONS: Record<number, string> = {
    [-1]: creditsIcon,
    0: ducketsIcon,
    5: diamondIcon
};

// purse_xml tool_tip_caption of each currency button.
const TOOLTIP_KEYS: Record<number, [string, string]> = {
    [-1]: ['purse_coins', 'Credits'],
    0: ['achievements.activitypoint.0', 'Duckets'],
    5: ['achievements.activitypoint.5', 'Diamonds']
};

// The amount keeps its right edge, so its field runs from the left edge of the row to that edge.
const getAmountWidth = (element: HTMLElement) => element.offsetLeft + element.offsetWidth;

export const CurrencyView: FC<CurrencyViewProps> = (props) => {
    const { type = -1, amount = -1, short = false } = props;
    const amountRef = useRef<HTMLSpanElement>(null);
    const [displayAmount] = useFittingAmounts(amountRef, [getAmountForms(amount, amount.toString(), short)], getAmountWidth);
    const airIcon = AIR_PURSE_ICONS[type];
    const tooltip = TOOLTIP_KEYS[type] ? localizeWithFallback(TOOLTIP_KEYS[type][0], TOOLTIP_KEYS[type][1]) : undefined;

    // credits open the web shop, duckets and diamonds open their catalog info pages.
    const onClick = useCallback(() => {
        switch (type) {
            case -1: {
                const url = GetConfigurationValue<string>('web.shop.relative.url', '');

                if (url) OpenUrl(new URL(url, window.location.href).href);

                return;
            }
            case 0:
                CreateLinkEvent('catalog/open/' + CatalogPageName.DUCKET_INFO);
                return;
            case 5:
                CreateLinkEvent('catalog/open/' + CatalogPageName.LOYALTY_INFO);
                return;
        }
    }, [type]);

    return (
        <div className={`volt-purse-currency group relative volt-purse-currency--${type}`}>
            <button type="button" aria-label={tooltip} className={`volt-purse-button allcurrencypurse currency-info currency-${type}`} onClick={onClick}>
                <span className="volt-purse-button__clip">
                    <span ref={amountRef} data-amount className="volt-purse-button__amount currency-text">
                        {displayAmount}
                    </span>
                </span>
                {airIcon ? <img src={airIcon} alt="" className="volt-purse-air-currency" /> : <LayoutCurrencyIcon type={type} />}
            </button>
            {(short || displayAmount !== amount.toString()) && (
                <div
                    role="tooltip"
                    className="pointer-events-none absolute right-full top-1/2 z-50 mr-2 -translate-y-1/2 whitespace-nowrap rounded bg-black/80 px-2 py-1 text-xs text-white opacity-0 shadow transition-opacity duration-150 group-hover:opacity-100"
                >
                    {LocalizeFormattedNumber(amount)}
                </div>
            )}
        </div>
    );
};
