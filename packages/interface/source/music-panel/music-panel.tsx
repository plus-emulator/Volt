import type { Playlist } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './music-panel.module.css';
import { OwnDiscs } from './own-discs.tsx';
import { PlayerDiscs } from './player-discs.tsx';

const UNKNOWN_PLAYLIST: Playlist = { capacity: 0, tracks: [] };

export const MusicPanel = (props: LivePanelProps) => {
  const { music, requestTracks, stop } = props.controls.music;
  const { player } = props.controls;
  const furniture = followFurniture(props);
  const isOwn = () => furniture().ownerId === player.details?.id;
  const songs = followSource(music, (source) => source.songs);
  const playlist = followSource(music, (source) => source.playlist ?? UNKNOWN_PLAYLIST);
  const playback = followSource(music, (source) => source.playback);
  const describePlayback = (): string => {
    const song = songs().get(playback()?.songId ?? 0);
    return song ? `Now playing ${song.title} by ${song.creator}` : 'No song is playing.';
  };
  onSettled(requestTracks);
  return (
    <Panel title="Music player" onClose={props.onClose}>
      <PanelBody>
        <div class={styles['playback']}>
          <p aria-live="polite">{describePlayback()}</p>
          <Show when={props.canBuild && playback()}>
            <PushButton onPress={() => stop(props.furnitureId)}>Stop the music</PushButton>
          </Show>
        </div>
        <PlayerDiscs
          furnitureId={props.furnitureId}
          controls={props.controls.music}
          playlist={playlist()}
          songs={songs()}
          playedPosition={playback()?.position}
          canPlay={props.canBuild}
          isOwn={isOwn()}
        />
        <Show when={isOwn()}>
          <OwnDiscs controls={props.controls.music} playlist={playlist()} songs={songs()} />
        </Show>
      </PanelBody>
    </Panel>
  );
};
