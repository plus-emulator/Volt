import type { AreaHider } from '@volt/world';
import { CheckField } from '../check-field/check-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './area-hider-panel.module.css';

interface AreaOptionsProps {
  readonly hider: AreaHider;
  readonly onChange: (difference: Partial<AreaHider>) => void;
}

export const AreaOptions = (props: AreaOptionsProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['options']}>
      <CheckField
        title={readText('widget.areahide.options.wallitems')}
        isChecked={props.hider.hasWallFurniture}
        isDisabled={props.hider.isOn}
        onChange={(hasWallFurniture) => props.onChange({ hasWallFurniture })}
      />
      <CheckField
        title={readText('widget.areahide.options.invert')}
        isChecked={props.hider.area.isInverted}
        isDisabled={props.hider.isOn}
        onChange={(isInverted) => props.onChange({ area: { ...props.hider.area, isInverted } })}
      />
      <p>{readText('widget.areahide.options.invert.info')}</p>
      <CheckField
        title={readText('widget.areahide.options.invisibility')}
        isChecked={props.hider.isInvisible}
        isDisabled={props.hider.isOn}
        onChange={(isInvisible) => props.onChange({ isInvisible })}
      />
      <p>{readText('widget.areahide.options.invisibility.info')}</p>
    </div>
  );
};
