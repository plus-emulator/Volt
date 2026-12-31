import { createSignal, onCleanup, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './music-panel.module.css';
import { OwnDiscs } from './own-discs.tsx';
import { PlayerDiscs } from './player-discs.tsx';

export const MusicPanel = (props: LivePanelProps) => {
  loadPanelArt('music', 'plain-scrollbar');
  const readText = useWindowTexts();
  const { music, requestTracks } = props.controls.music;
  const songs = followSource(music, (source) => source.songs);
  const [chosenDiscId, setChosenDiscId] = createSignal<number | undefined>(undefined);
  onCleanup(music.endPreview);
  onSettled(requestTracks);
  return (
    <Panel
      title={readText('playlist.editor.title')}
      frame="music-blue"
      rules={{ place: [80, 0], dragArea: 'window' }}
      onClose={props.onClose}
    >
      <div class={styles['editor']}>
        <OwnDiscs
          controls={props.controls.music}
          songs={songs()}
          chosenDiscId={chosenDiscId()}
          onChoose={setChosenDiscId}
          onOpenShop={props.controls.building.openDiscShop}
        />
        <PlayerDiscs
          furnitureId={props.furnitureId}
          controls={props.controls.music}
          songs={songs()}
          chosenDiscId={chosenDiscId()}
          onChoose={setChosenDiscId}
        />
      </div>
    </Panel>
  );
};
