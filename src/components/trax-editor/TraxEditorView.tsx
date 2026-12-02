import { FC } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useTraxEditorWindowStore } from '../../state/traxEditorWindowStore';

const LazyTraxEditorWindow = lazyWindow(
    () => import('./TraxEditorWindow').then((module) => ({ default: module.TraxEditorWindow })),
    'TraxEditor'
);

export const TraxEditorView: FC<{}> = () =>
{
    const hasOpened = useTraxEditorWindowStore((state) => state.hasOpened);
    const isVisible = useTraxEditorWindowStore((state) => state.isVisible);
    const closeEditor = useTraxEditorWindowStore((state) => state.hide);
    const handleChunkError = useTraxEditorWindowStore((state) => state.reset);

    if (!hasOpened) return null;

    return <LazyTraxEditorWindow isVisible={isVisible} onChunkError={handleChunkError} onClose={closeEditor} />;
};
