import type { RoomAppearance } from '@volt/world';
import { SelectField } from '../select-field/select-field.tsx';
import styles from './thickness-fields.module.css';

type Thickness = Pick<RoomAppearance, 'floorThickness' | 'wallThickness'>;

interface ThicknessFieldsProps {
  readonly draft: Thickness;
  readonly isClubMember: boolean;
  readonly onChange: (part: Partial<Thickness>) => void;
}

const THICKNESS_OPTIONS = [
  { value: -2, title: 'Thinnest' },
  { value: -1, title: 'Thin' },
  { value: 0, title: 'Normal' },
  { value: 1, title: 'Thick' },
];

export const ThicknessFields = (props: ThicknessFieldsProps) => (
  <div class={styles['pair']}>
    <SelectField
      title="Walls"
      options={THICKNESS_OPTIONS}
      value={props.draft.wallThickness}
      isDisabled={!props.isClubMember}
      onChange={(wallThickness) => props.onChange({ wallThickness })}
    />
    <SelectField
      title="Floor"
      options={THICKNESS_OPTIONS}
      value={props.draft.floorThickness}
      isDisabled={!props.isClubMember}
      onChange={(floorThickness) => props.onChange({ floorThickness })}
    />
  </div>
);
