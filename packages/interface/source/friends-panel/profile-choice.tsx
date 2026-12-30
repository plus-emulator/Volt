import type { FoundPlayer } from '@volt/world';
import { PlayerSummary } from './player-summary.tsx';
import styles from './player-row.module.css';

interface ProfileChoiceProps {
  readonly player: Pick<FoundPlayer, 'figure' | 'name'>;
  readonly note: string;
  readonly onPress: () => void;
}

export const ProfileChoice = (props: ProfileChoiceProps) => (
  <button
    class={styles['choice']}
    type="button"
    title={`Click to view profile of ${props.player.name}`}
    onClick={() => props.onPress()}
  >
    <PlayerSummary name={props.player.name} figure={props.player.figure} note={props.note} isOnline />
  </button>
);
