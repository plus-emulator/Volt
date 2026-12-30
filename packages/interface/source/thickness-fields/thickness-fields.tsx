import type { RoomAppearance } from '@volt/world';
import { SelectField } from '../select-field/select-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './thickness-fields.module.css';

type Thickness = Pick<RoomAppearance, 'floorThickness' | 'wallThickness'>;

interface ThicknessFieldsProps {
  readonly draft: Thickness;
  readonly isClubMember: boolean;
  readonly isTitleHidden?: boolean;
  readonly onChange: (part: Partial<Thickness>) => void;
}

const WALL_OPTIONS: readonly (readonly [number, WindowTextKey])[] = [
  [-2, 'navigator.roomsettings.wall_thickness.thinnest'],
  [-1, 'navigator.roomsettings.wall_thickness.thin'],
  [0, 'navigator.roomsettings.wall_thickness.normal'],
  [1, 'navigator.roomsettings.wall_thickness.thick'],
];
const FLOOR_OPTIONS: readonly (readonly [number, WindowTextKey])[] = [
  [-2, 'navigator.roomsettings.floor_thickness.thinnest'],
  [-1, 'navigator.roomsettings.floor_thickness.thin'],
  [0, 'navigator.roomsettings.floor_thickness.normal'],
  [1, 'navigator.roomsettings.floor_thickness.thick'],
];

export const ThicknessFields = (props: ThicknessFieldsProps) => {
  const text = useWindowTexts();
  return (
    <div class={styles['pair']}>
      <SelectField
        isTitleHidden={props.isTitleHidden ?? false}
        title={text('navigator.roomsettings.wall')}
        options={WALL_OPTIONS.map(([value, key]) => ({ value, title: text(key) }))}
        value={props.draft.wallThickness}
        isDisabled={!props.isClubMember}
        onChange={(wallThickness) => props.onChange({ wallThickness })}
      />
      <SelectField
        isTitleHidden={props.isTitleHidden ?? false}
        title={text('navigator.roomsettings.floor')}
        options={FLOOR_OPTIONS.map(([value, key]) => ({ value, title: text(key) }))}
        value={props.draft.floorThickness}
        isDisabled={!props.isClubMember}
        onChange={(floorThickness) => props.onChange({ floorThickness })}
      />
    </div>
  );
};
