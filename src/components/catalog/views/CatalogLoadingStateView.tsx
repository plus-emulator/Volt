import { FC } from 'react';
import { LocalizeText, localizeWithFallback } from '../../../api';
import { LayoutLoadingSpinnerView } from '../../../common';

interface CatalogLoadingStateViewProps {
    error?: 'timeout' | null;
    onRetry?: () => void;
}

export const CatalogLoadingStateView: FC<CatalogLoadingStateViewProps> = ({ error = null, onRetry = null }) => {
    if (error) {
        return (
            <div aria-live="assertive" className="volt-catalog-loading-state is-error" role="alert">
                <span>{localizeWithFallback('catalog.loading.timeout', 'The catalog page took too long to load.')}</span>
                {!!onRetry && (
                    <button className="volt-catalog-standard-button" type="button" onClick={onRetry}>
                        {localizeWithFallback('generic.retry', 'Retry')}
                    </button>
                )}
            </div>
        );
    }

    return (
        <div aria-live="polite" className="volt-catalog-loading-state" role="status">
            <LayoutLoadingSpinnerView />
            <span>{LocalizeText('generic.loading') || 'Loading...'}</span>
        </div>
    );
};
