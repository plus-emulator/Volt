import { FC } from 'react';
import { IPurchasableOffer, Offer, ProductTypeEnum } from '../../../../../api';
import { NativeText } from '../../../../../common/native-text/NativeText';

export const CatalogProductDetailsView: FC<{ offer: IPurchasableOffer; phone?: boolean }> = ({ offer, phone = false }) => {
    if (!offer) return null;

    const product = offer.product;
    const name = offer.localizationName || product?.productData?.name || '';
    const description = offer.localizationDescription;
    // ProductViewCatalogWidget: the texts turn black when no room canvas is shown (deals and badges).
    const textColor = offer.pricingModel === Offer.PRICING_MODEL_BUNDLE || product?.productType === ProductTypeEnum.BADGE ? 0x000000 : 0xffffff;

    return (
        <div aria-label={name} className="volt-catalog-product-details" role="group">
            {phone ? (
                <>
                    <strong>{name}</strong>
                    {description && <span>{description}</span>}
                </>
            ) : (
                <>
                    {/* ctlg_product_name (u_bold) and ctlg_description (u_small italic), 280px wide: white over the room canvas, black when it is hidden. */}
                    <NativeText
                        nativeResolution
                        transparent
                        background={textColor ^ 0xffffff}
                        className="volt-catalog-product-details-name"
                        maxWidth={280}
                        overrides={{ color: textColor }}
                        text={name}
                        textStyle="u_bold"
                    />
                    {!!description && (
                        <NativeText
                            nativeResolution
                            transparent
                            background={textColor ^ 0xffffff}
                            className="volt-catalog-product-details-description"
                            maxWidth={280}
                            overrides={{ color: textColor, italic: true }}
                            text={description}
                            textStyle="u_small"
                        />
                    )}
                </>
            )}
        </div>
    );
};
