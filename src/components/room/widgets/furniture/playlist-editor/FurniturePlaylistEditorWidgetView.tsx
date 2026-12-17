import { FC } from 'react';
import { LocalizeText, useVoltLayout } from '../../../../../api';
import { VoltCardContentView, VoltCardHeaderView, VoltCardView } from '../../../../../common';
import { useFurniturePlaylistEditorWidget } from '../../../../../hooks';
import { DiskInventoryView } from './DiskInventoryView';
import { SongPlaylistView } from './SongPlaylistView';

export const FurniturePlaylistEditorWidgetView: FC<{}> = (props) => {
    const layout = useVoltLayout();
    const {
        objectId = -1,
        currentPlayingIndex = -1,
        playlist = null,
        diskInventory = null,
        onClose = null,
        togglePlayPause = null,
        removeFromPlaylist = null,
        addToPlaylist = null
    } = useFurniturePlaylistEditorWidget();

    if (objectId === -1) return null;

    const empty = !playlist?.length && !diskInventory?.getKeys().length;

    return (
        <VoltCardView
            windowName="furniture-playlist-editor"
            className={empty ? 'volt-playlist-editor-widget is-empty' : 'volt-playlist-editor-widget'}
            theme="primary-slim"
            touchPresentation={empty || layout.startsWith('tablet') ? 'dialog' : 'auto'}
        >
            <VoltCardHeaderView headerText={LocalizeText('playlist.editor.title')} onCloseClick={onClose} />
            <VoltCardContentView>
                <div className="playlist-editor-layout flex flex-row gap-1 h-full min-h-0">
                    <div className="playlist-editor-pane relative overflow-hidden h-full rounded flex flex-col min-w-0">
                        <DiskInventoryView addToPlaylist={addToPlaylist} diskInventory={diskInventory} />
                    </div>
                    <div className="playlist-editor-pane relative overflow-hidden h-full rounded flex flex-col min-w-0">
                        <SongPlaylistView
                            currentPlayingIndex={currentPlayingIndex}
                            furniId={objectId}
                            playlist={playlist}
                            removeFromPlaylist={removeFromPlaylist}
                            togglePlayPause={togglePlayPause}
                        />
                    </div>
                </div>
            </VoltCardContentView>
        </VoltCardView>
    );
};
