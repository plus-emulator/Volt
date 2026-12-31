import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './closed-notice.module.css';

export const ClosedNotice = () => {
  loadPanelArt('help-bubble');
  const readText = useWindowTexts();
  return (
    <div class={styles['cover']}>
      <ArtIcon name="recycler-frank" title="" />
      <output class={styles['bubble']}>
        {readText('recycler.info.closed')}
        <ArtIcon name="recycler-sad-face" title="" />
      </output>
    </div>
  );
};
