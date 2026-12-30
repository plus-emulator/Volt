import type { Playlist } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './music-panel.module.css';
import { OwnDiscs } from './own-discs.tsx';
import { PlayerDiscs } from './player-discs.tsx';
import { loadPanelArt } from '../panel-art.ts';

const UNKNOWN_PLAYLIST: Playlist = { capacity: 0, tracks: [] };

export const MusicPanel = (props: LivePanelProps) => {
  loadPanelArt('music');
  const readText = useWindowTexts();
  const { music, requestTracks } = props.controls.music;
  const { player } = props.controls;
  const furniture = followFurniture(props);
  const isOwn = () => furniture().ownerId === player.details?.id;
  const songs = followSource(music, (source) => source.songs);
  const playlist = followSource(music, (source) => source.playlist ?? UNKNOWN_PLAYLIST);
  onSettled(requestTracks);
  return (
    <Panel
      title={readText('playlist.editor.title')}
      frame="music-blue"
      rules={{ place: [80, 0], dragArea: 'window' }}
      onClose={props.onClose}
    >
      <div class={styles['editor']}>
        <Show when={isOwn()}>
          <OwnDiscs controls={props.controls.music} playlist={playlist()} songs={songs()} />
        </Show>
        <PlayerDiscs
          furnitureId={props.furnitureId}
          controls={props.controls.music}
          playlist={playlist()}
          songs={songs()}
          canPlay={props.canBuild}
          isOwn={isOwn()}
        />
      </div>
    </Panel>
  );
};
