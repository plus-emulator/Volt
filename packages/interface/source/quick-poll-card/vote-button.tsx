import type { VoteCounts } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './vote-button.module.css';

interface VoteButtonProps {
  readonly vote: keyof VoteCounts;
  readonly title: string;
  readonly onPress: () => void;
}

export const VoteButton = (props: VoteButtonProps) => (
  <button
    class={styles['button']}
    type="button"
    title={props.title}
    aria-label={props.title}
    data-vote={props.vote}
    onClick={() => props.onPress()}
  >
    <ArtIcon name={`vote-${props.vote}`} title={props.title} />
  </button>
);
