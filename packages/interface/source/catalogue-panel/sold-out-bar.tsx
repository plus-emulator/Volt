import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './sold-out-bar.module.css';

export const SoldOutBar = () => {
  const readText = useWindowTexts();
  loadPanelArt('shop');
  return (
    <footer class={styles['bar']}>
      <strong>{readText('sold.ltd.items.not.available')}</strong>
    </footer>
  );
};
