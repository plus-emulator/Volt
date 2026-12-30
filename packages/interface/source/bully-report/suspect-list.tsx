import { PlayerFace } from '../player-face/player-face.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bully-report.module.css';
import type { Suspect } from './follow-suspects.ts';

interface SuspectListProps {
  readonly suspects: readonly Suspect[];
  readonly chosenId: number | undefined;
  readonly onChoose: (accountId: number) => void;
}

const ROW_HEIGHT = 51;

export const SuspectList = (props: SuspectListProps) => {
  const text = useWindowTexts();
  return (
    <VirtualGrid entries={props.suspects} cellHeight={ROW_HEIGHT}>
      {(suspect) => (
        <button
          type="button"
          class={styles['suspect']}
          aria-pressed={props.chosenId === suspect().accountId ? 'true' : 'false'}
          onClick={() => props.onChoose(suspect().accountId)}
        >
          <span class={styles['face']}>
            <PlayerFace figure={suspect().figure} />
          </span>
          <b class={styles['name']}>{suspect().name}</b>
          <span class={styles['room']}>
            {suspect().roomName && text('help.emergency.main.step.two.room.name', { ROOM_NAME: suspect().roomName })}
          </span>
        </button>
      )}
    </VirtualGrid>
  );
};
