import { CheckField } from '../check-field/check-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { SlotSection } from '../wired-form-window/slot-section.tsx';
import type { ChestFieldsProps } from './chest-fields-props.ts';
import styles from './chest-panel.module.css';

export const AccessFields = (props: ChestFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <SlotSection title={readText('wiredchests.settings.access')}>
      <div class={styles['checks']}>
        <CheckField
          title={readText('wiredchests.settings.access.open')}
          isChecked={props.settings.canEveryoneOpen}
          onChange={(canEveryoneOpen) => props.onChange({ canEveryoneOpen })}
        />
        <CheckField
          title={readText('wiredchests.settings.access.donate')}
          isChecked={props.settings.canEveryoneDonate}
          onChange={(canEveryoneDonate) => props.onChange({ canEveryoneDonate })}
        />
      </div>
    </SlotSection>
  );
};
