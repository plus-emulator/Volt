import type { Player } from '@volt/world';
import type { FloorPreviewOpener } from '../floor-preview.ts';
import { followSource } from '../follow-source.ts';
import { BrushBar } from './brush-bar.tsx';
import type { createFloorDraft } from './create-floor-draft.ts';
import styles from './floor-editor.module.css';
import { FloorMapField } from './floor-map-field.tsx';
import { FloorStage } from './floor-stage.tsx';
import { PlanFields } from './plan-fields.tsx';

interface FloorBoardsProps {
  readonly floor: ReturnType<typeof createFloorDraft>;
  readonly openFloorPreview: FloorPreviewOpener;
  readonly player: Player;
}

export const FloorBoards = (props: FloorBoardsProps) => {
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  return (
    <div class={styles['fields']}>
      <div class={styles['board']}>
        <BrushBar brush={props.floor.brush()} onChange={props.floor.changeBrush} />
        <FloorMapField
          draft={props.floor.draft()}
          occupiedKeys={props.floor.occupiedKeys()}
          onPaint={props.floor.paint}
        />
      </div>
      <div class={styles['board']}>
        <PlanFields draft={props.floor.draft()} isClubMember={isClubMember()} onChange={props.floor.change} />
        <FloorStage draft={props.floor.draft()} openFloorPreview={props.openFloorPreview} />
      </div>
    </div>
  );
};
