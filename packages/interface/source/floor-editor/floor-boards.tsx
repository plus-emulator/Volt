import type { Player } from '@volt/world';
import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPicture } from '../load-picture.ts';
import { BrushBar } from './brush-bar.tsx';
import type { FloorDraft } from './create-floor-draft.ts';
import styles from './floor-editor.module.css';
import { FloorMapField } from './floor-map-field.tsx';
import { FloorStage } from './floor-stage.tsx';
import { PlanFields } from './plan-fields.tsx';

interface FloorBoardsProps {
  readonly floor: FloorDraft;
  readonly player: Player;
  readonly tilesUrl: string;
}

export const FloorBoards = (props: FloorBoardsProps) => {
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  const sheet = createMemo(() => loadPicture(props.tilesUrl));
  return (
    <div class={styles['fields']}>
      <div class={styles['board']}>
        <BrushBar brush={props.floor.brush()} onChange={props.floor.changeBrush} />
        <FloorMapField floor={props.floor} sheet={sheet()} />
      </div>
      <div class={styles['board']}>
        <PlanFields draft={props.floor.draft()} isClubMember={isClubMember()} onChange={props.floor.change} />
        <FloorStage draft={props.floor.draft()} sheet={sheet()} revertCount={props.floor.revertCount()} />
      </div>
    </div>
  );
};
