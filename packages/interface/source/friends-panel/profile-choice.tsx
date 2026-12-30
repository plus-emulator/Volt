import type { FoundPlayer } from '@volt/world';
import { PlayerSummary } from './player-summary.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './player-row.module.css';

interface ProfileChoiceProps {
  readonly player: Pick<FoundPlayer, 'figure' | 'name'>;
  readonly note: string;
  readonly onPress: () => void;
}

export const ProfileChoice = (props: ProfileChoiceProps) => {
  const readText = useWindowTexts();
  return (
    <button
      class={styles['choice']}
      type="button"
      title={readText('infostand.profile.link.tooltip')}
      onClick={() => props.onPress()}
    >
      <PlayerSummary name={props.player.name} figure={props.player.figure} note={props.note} isOnline />
    </button>
  );
};
