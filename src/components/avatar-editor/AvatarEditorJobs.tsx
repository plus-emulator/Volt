import { AddLinkEventTracker, AvatarFigurePartType, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { IsPhoneLayout } from '../../api';
import { useAvatarEditor } from '../../hooks';
import { useAvatarEditorWindowStore } from '../../state';
import { resetStores } from '../../state/resetStores';

/**
 * Work the avatar editor does for others: its links, and the open state that it gives to the shared `useAvatarEditor`.
 * The shared hook loads the editor data only while it is told the window is open. It runs also when a theme replaces the avatar editor.
 */
export const AvatarEditorJobs: FC<{}> = () => {
    const isVisible = useAvatarEditorWindowStore((state) => state.isVisible);
    const { setIsVisible: setEditorVisibility, setClothingChangeData = null } = useAvatarEditor();

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                const store = useAvatarEditorWindowStore.getState();

                switch (parts[1]) {
                    case 'show':
                        if (parts[2] && parts[3] && (parts[2] === AvatarFigurePartType.MALE || parts[2] === AvatarFigurePartType.FEMALE)) {
                            setClothingChangeData({ objectId: Number(parts[3]), gender: parts[2] });
                            store.setWardrobeOpen(false);
                        } else {
                            setClothingChangeData(null);
                            store.setWardrobeOpen(!IsPhoneLayout());
                        }
                        store.setVisible(true);
                        return;
                    case 'hide':
                        setClothingChangeData(null);
                        store.setVisible(false);
                        return;
                    case 'toggle':
                        setClothingChangeData(null);
                        store.toggle(!IsPhoneLayout());
                        return;
                }
            },
            eventUrlPrefix: 'avatar-editor/'
        };

        const classicLinkTracker: ILinkEventTracker = {
            eventUrlPrefix: 'avatareditor/',
            linkReceived: (url) => {
                if (url.split('/')[1] !== 'open') return;

                const store = useAvatarEditorWindowStore.getState();

                setClothingChangeData(null);
                store.setWardrobeOpen(!IsPhoneLayout());
                store.setVisible(!store.isVisible);
            }
        };

        AddLinkEventTracker(linkTracker);
        AddLinkEventTracker(classicLinkTracker);

        return () => {
            RemoveLinkEventTracker(linkTracker);
            RemoveLinkEventTracker(classicLinkTracker);
        };
    }, [setClothingChangeData]);

    useEffect(() => {
        setEditorVisibility(isVisible);

        if (!isVisible) {
            setClothingChangeData(null);
            useAvatarEditorWindowStore.getState().setWardrobeOpen(false);
        }
    }, [isVisible, setEditorVisibility, setClothingChangeData]);

    useEffect(() => () => resetStores(useAvatarEditorWindowStore), []);

    return null;
};
