import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { WiredField } from '../wired-panel/wired-form.ts';
import styles from './turn-system-picture.module.css';

export const turnSystemPicture =
  (at: number): WiredField =>
  (props) => {
    loadPanelArt('wired-projectile');
    return (
      <div class={styles['picture']}>
        <ArtIcon name={`turn-system-${props.form.readNumber(at)}`} title="" />
      </div>
    );
  };
