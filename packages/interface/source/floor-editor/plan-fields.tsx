import { changeWallHeight, type FloorPlanDraft } from '@volt/world';
import { Show } from 'solid-js';
import { SelectField } from '../select-field/select-field.tsx';
import { ThicknessFields } from '../thickness-fields/thickness-fields.tsx';
import styles from './floor-editor.module.css';

interface PlanFieldsProps {
  readonly draft: FloorPlanDraft;
  readonly isClubMember: boolean;
  readonly onChange: (part: Partial<FloorPlanDraft>) => void;
}

const HIGHEST_WALL = 15;
const ROTATION_OPTIONS = [
  'Up and right',
  'Right',
  'Down and right',
  'Down',
  'Down and left',
  'Left',
  'Up and left',
  'Up',
].map((title, value) => ({ value, title }));
const WALL_HEIGHT_OPTIONS = [
  { value: -1, title: 'Follow the floor' },
  ...Array.from({ length: HIGHEST_WALL + 1 }, (_height, value) => ({ value, title: String(value) })),
];

export const PlanFields = (props: PlanFieldsProps) => (
  <>
    <div class={styles['pair']}>
      <SelectField
        look="boxed"
        title="Visitors enter facing"
        options={ROTATION_OPTIONS}
        value={props.draft.entryTile.rotation}
        onChange={(rotation) => props.onChange({ entryTile: { ...props.draft.entryTile, rotation } })}
      />
      <SelectField
        look="boxed"
        title="Wall height"
        options={WALL_HEIGHT_OPTIONS}
        value={props.draft.plan.fixedWallHeight}
        onChange={(wallHeight) => props.onChange({ plan: changeWallHeight(props.draft.plan, wallHeight) })}
      />
    </div>
    <ThicknessFields draft={props.draft} isClubMember={props.isClubMember} onChange={props.onChange} />
    <Show when={!props.isClubMember}>
      <p class={styles['hint']}>Only club members can change the thickness.</p>
    </Show>
  </>
);
