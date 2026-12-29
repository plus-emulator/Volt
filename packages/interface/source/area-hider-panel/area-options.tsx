import type { AreaHider } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';

interface AreaOptionsProps {
  readonly hider: AreaHider;
  readonly onChange: (difference: Partial<AreaHider>) => void;
}

export const AreaOptions = (props: AreaOptionsProps) => (
  <>
    <CheckField
      title="Also hide furniture on the walls"
      isChecked={props.hider.hasWallFurniture}
      isDisabled={props.hider.isOn}
      onChange={(hasWallFurniture) => props.onChange({ hasWallFurniture })}
    />
    <CheckField
      title="Hide everything outside the area instead"
      isChecked={props.hider.area.isInverted}
      isDisabled={props.hider.isOn}
      onChange={(isInverted) => props.onChange({ area: { ...props.hider.area, isInverted } })}
    />
    <CheckField
      title="Hide this furniture too"
      isChecked={props.hider.isInvisible}
      isDisabled={props.hider.isOn}
      onChange={(isInvisible) => props.onChange({ isInvisible })}
    />
  </>
);
