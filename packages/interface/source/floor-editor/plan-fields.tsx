import type { FloorPlanDraft } from '@volt/world';
import { ThicknessFields } from '../thickness-fields/thickness-fields.tsx';
import styles from './floor-editor.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { WallHeightField } from './wall-height-field.tsx';

interface PlanFieldsProps {
  readonly draft: FloorPlanDraft;
  readonly isClubMember: boolean;
  readonly onChange: (part: Partial<FloorPlanDraft>) => void;
}

const ROTATIONS = 8;
const ROTATION_TITLES = [
  'Up and right',
  'Right',
  'Down and right',
  'Down',
  'Down and left',
  'Left',
  'Up and left',
  'Up',
];

export const PlanFields = (props: PlanFieldsProps) => {
  const turn = (step: number): void => {
    const rotation = (props.draft.entryTile.rotation + step + ROTATIONS) % ROTATIONS;
    props.onChange({ entryTile: { ...props.draft.entryTile, rotation } });
  };
  const text = useWindowTexts();
  return (
    <div class={styles['options']}>
      <div class={styles['direction']}>
        <span>{text('floor.plan.editor.enter.direction')}</span>
        <button class={styles['turn']} type="button" aria-label="Turn left" onClick={() => turn(1)}>
          ◀
        </button>
        <output>{ROTATION_TITLES[props.draft.entryTile.rotation]}</output>
        <button class={styles['turn']} type="button" aria-label="Turn right" onClick={() => turn(-1)}>
          ▶
        </button>
      </div>
      <div class={styles['look']}>
        <span>{text('floor.plan.editor.room.options')}</span>
        <ThicknessFields
          isTitleHidden
          draft={props.draft}
          isClubMember={props.isClubMember}
          onChange={props.onChange}
        />
      </div>
      <WallHeightField plan={props.draft.plan} onChange={(plan) => props.onChange({ plan })} />
    </div>
  );
};
