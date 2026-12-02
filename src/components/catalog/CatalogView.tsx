import { FC, useCallback } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useCatalogData, useCatalogUiState } from '../../hooks';

const LazyCatalogWindowContent = lazyWindow(
    () => import('./CatalogWindowContent').then((module) => ({ default: module.CatalogWindowContent })),
    'Catalog'
);

/** The catalog window. Its links, packets and popups run in `CatalogJobs`. */
const CatalogViewInner: FC<{}> = () => {
    const { isVisible = false, setIsVisible = null } = useCatalogUiState();

    const handleChunkError = useCallback(() => setIsVisible(false), [setIsVisible]);

    if (!isVisible) return null;

    return <LazyCatalogWindowContent onChunkError={handleChunkError} />;
};

export const CatalogView: FC<{}> = () => {
    const { catalogLocalizationVersion = 0 } = useCatalogData();

    return (
        <>
            <div className="hidden" data-catalog-localization-version={catalogLocalizationVersion} />
            <CatalogViewInner />
        </>
    );
};
