import { loadPanelArt } from '../panel-art.ts';
import { isCelebration } from '../wired-styles.ts';
import styles from './holiday-banner.module.css';

export const HolidayBanner = () => {
  const scene = isCelebration(new Date()) ? 'city' : 'sky';
  loadPanelArt(`wired-holidays-${scene}`);
  return (
    <div class={styles['scene']} data-scene={scene}>
      <div class={styles['sparks']} />
      <div class={styles['snow']} />
      <div class={styles['foreground']} />
    </div>
  );
};
