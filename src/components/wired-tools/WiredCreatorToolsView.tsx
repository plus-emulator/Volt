import { FC, useCallback, useEffect, useState } from 'react';
import { ensureWiredTextsLoaded } from '../../api/wired/loadWiredTexts';
import { lazyWindow } from '../../common/lazyWindow';
import { useWiredCreatorToolsLinkStore } from '../../state/wiredCreatorToolsLinkStore';
import { useWiredCreatorToolsUiStore } from './wiredCreatorToolsUiStore';

const LazyWiredCreatorToolsContent = lazyWindow(async () => {
    const [, module] = await Promise.all([ensureWiredTextsLoaded(), import('./WiredCreatorToolsContent')]);

    return { default: module.WiredCreatorToolsContent };
}, 'WiredCreatorTools');

export const WiredCreatorToolsView: FC<{}> = () => {
    const isVisible = useWiredCreatorToolsUiStore((s) => s.isVisible);
    const setIsVisible = useWiredCreatorToolsUiStore((s) => s.setIsVisible);
    const pendingLink = useWiredCreatorToolsLinkStore((s) => s.pendingLink);
    const clearLink = useWiredCreatorToolsLinkStore((s) => s.clearLink);
    const setIsReady = useWiredCreatorToolsLinkStore((s) => s.setIsReady);
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        if (isVisible) setHasMounted(true);
    }, [isVisible]);

    useEffect(() => {
        if (pendingLink !== null) setHasMounted(true);
    }, [pendingLink]);

    // Without the tools, the job keeps the links again.
    useEffect(() => () => setIsReady(false), [setIsReady]);

    const handleReady = useCallback(() => setIsReady(true), [setIsReady]);

    const handleChunkError = useCallback(() => {
        setIsReady(false);
        setHasMounted(false);
        clearLink();
        setIsVisible(false);
    }, [setIsReady, clearLink, setIsVisible]);

    if (!hasMounted && pendingLink === null) return null;

    return (
        <LazyWiredCreatorToolsContent
            initialLink={pendingLink}
            onChunkError={handleChunkError}
            onInitialLinkHandled={clearLink}
            onReady={handleReady}
        />
    );
};
