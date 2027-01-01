import { createSignal, onCleanup, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './music-panel.module.css';
import { OwnDiscs } from './own-discs.tsx';
import { PlayerDiscs } from './player-discs.tsx';

const DISC_SHOP_LINK = 'catalog/open/trax_songs';

export const MusicPanel = (props: FurniturePanelProps<'links' | 'locateImage' | 'music'>) => {
  loadPanelArt('music', 'plain-scrollbar');
  const readText = useWindowTexts();
  const { commands, music, previewer } = props.controls.music;
  const songs = followSource(music, (source) => source.songs);
  const [chosenDiscId, setChosenDiscId] = createSignal<number | undefined>(undefined);
  const locatePicture = (name: string): string => `url("${props.controls.locateImage(`playlist/${name}.gif`)}")`;
  onCleanup(previewer.end);
  onSettled(commands.requestTracks);
  return (
    <Panel
      title={readText('playlist.editor.title')}
      frame="music-blue"
      rules={{ place: [80, 0], dragArea: 'window' }}
      onClose={props.onClose}
    >
      <div
        class={styles['editor']}
        style={{
          '--discs-picture': locatePicture('title_mymusic'),
          '--playlist-picture': locatePicture('title_playlist'),
          '--preview-picture': locatePicture('background_preview_playing'),
          '--shop-picture': locatePicture('background_get_more_music'),
          '--invitation-picture': locatePicture('background_add_songs'),
        }}
      >
        <OwnDiscs
          controls={props.controls.music}
          songs={songs()}
          chosenDiscId={chosenDiscId()}
          onChoose={setChosenDiscId}
          onOpenShop={() => props.controls.links.follow(DISC_SHOP_LINK)}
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
