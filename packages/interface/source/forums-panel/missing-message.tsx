import { onSettled } from 'solid-js';
import styles from './message-row.module.css';

interface MissingMessageProps {
  readonly onMissing: () => void;
}

export const MissingMessage = (props: MissingMessageProps) => {
  onSettled(() => props.onMissing());
  return <div class={styles['missing']}>Loading…</div>;
};
