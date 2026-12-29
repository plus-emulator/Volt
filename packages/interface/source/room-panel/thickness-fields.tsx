import { SelectField } from '../select-field/select-field.tsx';
import styles from './room-panel.module.css';
import type { ClubPageProps } from './settings-page-props.ts';

const THICKNESS_OPTIONS = [
  { value: -2, title: 'Thinnest' },
  { value: -1, title: 'Thin' },
  { value: 0, title: 'Normal' },
  { value: 1, title: 'Thick' },
];

export const ThicknessFields = (props: ClubPageProps) => (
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
