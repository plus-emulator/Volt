import type { TrophyContent } from '@volt/world';
import { createMemo, Loading } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { Panel } from '../panel/panel.tsx';
import styles from './trophy-panel.module.css';

interface TrophyPanelProps {
  readonly trophy: TrophyContent;
  readonly building: BuildingControls;
  readonly onClose: () => void;
}

export const TrophyPanel = (props: TrophyPanelProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  return (
    <Panel title="Trophy" onClose={props.onClose}>
      <div class={styles['trophy']}>
        <strong>
          <Loading fallback="…">{describer()({ kind: 'floor', typeId: props.trophy.typeId }).title}</Loading>
        </strong>
        <p class={styles['text']}>{props.trophy.text}</p>
        <footer class={styles['signature']}>
          <span>{props.trophy.date}</span>
          <b>{props.trophy.winnerName}</b>
        </footer>
      </div>
    </Panel>
  );
};
