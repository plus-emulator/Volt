import type { FloorPlanDraft } from '@volt/world';
import { ThicknessFields } from '../thickness-fields/thickness-fields.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { EntryDirection } from './entry-direction.tsx';
import styles from './floor-editor.module.css';
import { WallHeightField } from './wall-height-field.tsx';

interface PlanFieldsProps {
  readonly draft: FloorPlanDraft;
  readonly isClubMember: boolean;
  readonly onChange: (part: Partial<FloorPlanDraft>) => void;
}

export const PlanFields = (props: PlanFieldsProps) => {
  const text = useWindowTexts();
  return (
    <div class={styles['options']}>
      <EntryDirection entryTile={props.draft.entryTile} onChange={(entryTile) => props.onChange({ entryTile })} />
      <div class={styles['look']}>
        <span>{text('floor.plan.editor.room.options')}</span>
        <ThicknessFields look="boxed" draft={props.draft} isClubMember={props.isClubMember} onChange={props.onChange} />
      </div>
      <WallHeightField plan={props.draft.plan} onChange={(plan) => props.onChange({ plan })} />
    </div>
  );
};
