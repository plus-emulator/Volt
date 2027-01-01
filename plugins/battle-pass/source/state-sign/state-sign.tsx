import styles from './state-sign.module.css';

const TICK = 'M9 21l8 8 14-17';
const SHACKLE = 'M5 9V7a4 4 0 0 1 8 0v2';

export const TickSign = () => (
  <svg class={styles['sign']} width="22" height="22" viewBox="0 0 40 40" aria-hidden="true">
    <path class={styles['edge']} d={TICK} />
    <path class={styles['tick']} d={TICK} />
  </svg>
);

export const PadlockSign = () => (
  <svg class={styles['sign']} width="14" height="16" viewBox="0 0 18 20" aria-hidden="true">
    <path class={styles['lockEdge']} d={SHACKLE} />
    <path class={styles['shackle']} d={SHACKLE} />
    <rect class={styles['lock']} x="2" y="9" width="14" height="10" rx="2" />
    <path class={styles['hole']} d="M8 12h2v4H8z" />
  </svg>
);
