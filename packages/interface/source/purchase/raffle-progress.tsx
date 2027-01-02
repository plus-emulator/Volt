import { createSignal, onCleanup } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './raffle-progress.module.css';

const DOT_MILLISECONDS = 150;
const MOST_DOTS = 14;

export const RaffleProgress = () => {
  const readText = useWindowTexts();
  const [dotCount, setDotCount] = createSignal(1);
  const timer = setInterval(() => setDotCount((count) => (count % MOST_DOTS) + 1), DOT_MILLISECONDS);
  onCleanup(() => clearInterval(timer));
  return (
    <div class={styles['progress']}>
      <output class={styles['text']}>
        {readText('catalog.purchase.confirmation.dialog.raffling')}
        <span aria-hidden="true">{'.'.repeat(dotCount())}</span>
      </output>
      <span class={styles['plate']}>
        <ArtIcon name="limited-plate" title="" />
      </span>
    </div>
  );
};
