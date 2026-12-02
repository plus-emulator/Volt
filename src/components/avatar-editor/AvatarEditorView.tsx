import { FC, useCallback, useState } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useAvatarEditorWindowStore } from '../../state';

const INITIAL_EDITOR_POSITION = { x: 100, y: 30 };

const LazyAvatarEditorWindow = lazyWindow(
    () => import('./AvatarEditorWindow').then((module) => ({ default: module.AvatarEditorWindow })),
    'AvatarEditor'
);

export const AvatarEditorView: FC<{}> = () => {
    const isVisible = useAvatarEditorWindowStore((state) => state.isVisible);
    const isWardrobeOpen = useAvatarEditorWindowStore((state) => state.isWardrobeOpen);
    const setIsWardrobeOpen = useAvatarEditorWindowStore((state) => state.setWardrobeOpen);
    const [editorPosition, setEditorPosition] = useState(INITIAL_EDITOR_POSITION);

    const onClose = useCallback(() => useAvatarEditorWindowStore.getState().setVisible(false), []);

    if (!isVisible) return null;

    return (
        <LazyAvatarEditorWindow
            editorPosition={editorPosition}
            isWardrobeOpen={isWardrobeOpen}
            onChunkError={onClose}
            onClose={onClose}
            setEditorPosition={setEditorPosition}
            setIsWardrobeOpen={setIsWardrobeOpen}
        />
    );
};
