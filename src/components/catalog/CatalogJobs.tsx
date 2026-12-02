import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { CatalogType, GetConfigurationValue } from '../../api';
import { WidgetErrorBoundary } from '../../common';
import { CatalogEffectsHost } from '../../hooks';
import { useCatalogStore } from '../../hooks/catalog/catalogStore';
import { CatalogPlacedOfferConfirmView } from './views/CatalogPlacedOfferConfirmView';
import { CatalogGiftView } from './views/gift/CatalogGiftView';
import { MarketplacePostOfferView } from './views/page/layout/marketplace/MarketplacePostOfferView';

const isBuildersClubEnabled = () => GetConfigurationValue<boolean>('builders.club.enabled', true);

const getCatalogTypeFromLink = (type?: string) => {
    switch ((type || '').toLowerCase()) {
        case 'bc':
        case 'builder':
        case 'buildersclub':
        case 'builders_club':
        case 'warehouse':
            return isBuildersClubEnabled() ? CatalogType.BUILDER : CatalogType.NORMAL;
        default:
            return CatalogType.NORMAL;
    }
};

/**
 * Work the catalog does for others: its links, the purchase and placement packets, and the popups other parts open
 * (gift, placed offer confirm, marketplace offer). It runs also when a theme replaces the catalog.
 * `CatalogEffectsHost` binds the query client while it renders, so it must come before every catalog consumer.
 */
export const CatalogJobs: FC<{}> = () => {
    // The popups render again when the catalog texts change.
    useCatalogStore((state) => state.catalogLocalizationVersion);

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                const { setIsVisible, openPageById, openPageByName, openPageByOfferId, openCatalogByType, toggleCatalogByType } = useCatalogStore.getState();

                switch (parts[1]) {
                    case 'show':
                        if (parts.length > 2) {
                            openCatalogByType(getCatalogTypeFromLink(parts[2]));

                            return;
                        }

                        setIsVisible(true);
                        return;
                    case 'hide':
                        setIsVisible(false);
                        return;
                    case 'toggle':
                        if (parts.length > 2) {
                            toggleCatalogByType(getCatalogTypeFromLink(parts[2]));

                            return;
                        }

                        setIsVisible((prevValue) => !prevValue);
                        return;
                    case 'warehouse':
                        openCatalogByType(getCatalogTypeFromLink('warehouse'));

                        if (parts.length === 4 && parts[2] === 'offerId') {
                            openPageByOfferId(parseInt(parts[3]));

                            return;
                        }

                        if (parts.length > 2 && parts[2]) {
                            const pageId = Number(parts[2]);

                            if (Number.isInteger(pageId) && pageId > 0) openPageById(pageId);
                            else openPageByName(parts[2]);
                        }

                        return;
                    case 'open':
                        if (parts.length > 2) openCatalogByType(CatalogType.NORMAL);

                        if (parts.length > 2) {
                            if (parts.length === 4) {
                                switch (parts[2]) {
                                    case 'offerId':
                                        openPageByOfferId(parseInt(parts[3]));
                                        return;
                                }
                            } else {
                                const pageId = Number(parts[2]);

                                if (Number.isInteger(pageId) && pageId > 0) openPageById(pageId);
                                else openPageByName(parts[2]);
                            }
                        } else {
                            setIsVisible(true);
                        }

                        return;
                }
            },
            eventUrlPrefix: 'catalog/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    // Each popup has its own guard, so an error in one of them does not stop the purchase and placement work or the other popups.
    return (
        <>
            <CatalogEffectsHost />
            <WidgetErrorBoundary name="CatalogGift">
                <CatalogGiftView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="CatalogPlacedOfferConfirm">
                <CatalogPlacedOfferConfirmView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="MarketplacePostOffer">
                <MarketplacePostOfferView />
            </WidgetErrorBoundary>
        </>
    );
};
