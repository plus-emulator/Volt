import { FC } from 'react';
import { IsTouchLayout, localizeWithFallback, useVoltLayout } from '../../../../../api';
import { SubpixelText } from '../../../../../common/native-text/SubpixelText';

const LOCALIZATION_KEY = 'catalog.purchase.select.info';
const DEFAULT_TEXT = 'Select an item to continue.';

/** purchaseWidget selection_information: ${catalog.purchase.select.info} in u_headline_small 0x666666, centred in a 341px text field (so on sub-pixel pens). */
export const CatalogPurchaseSelectionPrompt: FC = () => {
    const isTouch = IsTouchLayout(useVoltLayout());
    const localizedText = localizeWithFallback(LOCALIZATION_KEY, DEFAULT_TEXT);
    const text = localizedText === `\${${LOCALIZATION_KEY}}` ? DEFAULT_TEXT : localizedText;

    if (isTouch) {
        return (
            <span className="volt-catalog-purchase-selection-prompt is-touch" role="status">
                {text}
            </span>
        );
    }

    return (
        <span className="volt-catalog-purchase-selection-prompt" role="status">
            <SubpixelText
                align="center"
                background={0xd1d0ca}
                className="volt-catalog-purchase-selection-text"
                color={0x666666}
                text={text}
                textStyle="u_headline_small"
                width={341}
            />
        </span>
    );
};
