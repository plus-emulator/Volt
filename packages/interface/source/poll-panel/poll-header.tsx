import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './poll-header.module.css';

interface PollHeaderProps {
  readonly icon: 'poll-offer' | 'poll-question';
  readonly headline: string;
}

export const PollHeader = (props: PollHeaderProps) => (
  <header class={styles['header']} data-icon={props.icon}>
    <span class={styles['picture']}>
      <ArtIcon name={props.icon} title="" />
    </span>
    <h3 class={styles['headline']}>{props.headline}</h3>
  </header>
);
