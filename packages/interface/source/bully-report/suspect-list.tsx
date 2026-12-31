import { PlayerFace } from '../player-face/player-face.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bully-report.module.css';
import type { Suspect } from './follow-suspects.ts';

const ROW_HEIGHTS = { sunk: 51, card: 57 };

interface SuspectListProps {
  readonly look: keyof typeof ROW_HEIGHTS;
  readonly suspects: readonly Suspect[];
  readonly chosenId: number | undefined;
  readonly onChoose: (accountId: number) => void;
}

export const SuspectList = (props: SuspectListProps) => {
  const text = useWindowTexts();
  return (
    <VirtualGrid entries={props.suspects} cellHeight={ROW_HEIGHTS[props.look]}>
      {(suspect) => (
        <button
          type="button"
          class={styles['suspect']}
          data-look={props.look}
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
