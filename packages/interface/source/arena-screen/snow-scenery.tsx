import { loadPanelArt } from '../panel-art.ts';
import styles from './snow-scenery.module.css';

export const SnowScenery = () => {
  loadPanelArt('snowstorm-scenery');
  return <div class={styles['scenery']} />;
};
