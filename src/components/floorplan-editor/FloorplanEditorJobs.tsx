import { AddLinkEventTracker, FloorHeightMapEvent, ILinkEventTracker, RemoveLinkEventTracker, RoomEngineEvent, RoomVisualizationSettingsEvent } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useMessageEvent, useVoltEvent } from '../../hooks';
import { useFloorplanEditorStore } from '../../state/floorplanEditorStore';
import { resetStores } from '../../state/resetStores';

/** Work the floor plan editor does for others: the `floor-editor/` links and the floor data of each room entry. It runs also when a theme replaces the editor. */
export const FloorplanEditorJobs: FC<{}> = () => {
    useVoltEvent<RoomEngineEvent>(RoomEngineEvent.DISPOSED, () => useFloorplanEditorStore.getState().hide());

    useMessageEvent<FloorHeightMapEvent>(FloorHeightMapEvent, (event) => {
        const parser = event.getParser();

        useFloorplanEditorStore.getState().setHeightMap({ model: parser.model ?? '', wallHeight: parser.wallHeight });
    });

    useMessageEvent<RoomVisualizationSettingsEvent>(RoomVisualizationSettingsEvent, (event) => {
        const parser = event.getParser();

        useFloorplanEditorStore.getState().setVisualization({ thicknessWall: parser.thicknessWall, thicknessFloor: parser.thicknessFloor });
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                const store = useFloorplanEditorStore.getState();

                if (parts[1] === 'show') store.show();
                else if (parts[1] === 'hide') store.hide();
                else if (parts[1] === 'toggle') store.toggle();
            },
            eventUrlPrefix: 'floor-editor/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useFloorplanEditorStore), []);

    return null;
};
