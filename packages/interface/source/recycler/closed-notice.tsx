import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { FrankPetting } from './frank-petting.tsx';
import styles from './closed-notice.module.css';

const PET_KEY = 'recycler.pat_frank';

export const ClosedNotice = () => {
  loadPanelArt('help-bubble');
  const readText = useWindowTexts();
  const petTitle = (): string => readText(PET_KEY);
  return (
    <div class={styles['cover']}>
      <ArtIcon name="recycler-frank" title="" />
      <output class={styles['bubble']}>
        {readText('recycler.info.closed')}
        <ArtIcon name="recycler-sad-face" title="" />
      </output>
      <Show when={petTitle() !== PET_KEY}>
        <FrankPetting title={petTitle()} />
      </Show>
    </div>
  );
};
