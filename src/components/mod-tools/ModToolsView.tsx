import { FC, useCallback, useEffect, useState } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useModToolsPanelStore } from '../../state/modToolsPanelStore';

const LazyModToolsContent = lazyWindow(
    () => import('./ModToolsContent').then((module) => ({ default: module.ModToolsContent })),
    'ModTools'
);

export const ModToolsView: FC<{}> = () => {
    const loadRequests = useModToolsPanelStore((state) => state.loadRequests);
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        if (loadRequests > 0) setHasMounted(true);
    }, [loadRequests]);

    const handleChunkError = useCallback(() => setHasMounted(false), []);

    if (!hasMounted) return null;

    return <LazyModToolsContent onChunkError={handleChunkError} />;
};
