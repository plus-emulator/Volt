import type { RoomClosing } from '@volt/world';
import { createSignal } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { CheckField } from '../check-field/check-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './staff-panel.module.css';

interface ClosingFormProps {
  readonly onClose: (closing: RoomClosing) => void;
}

const NOTHING_CHOSEN: RoomClosing = { isLocking: false, isRenaming: false, isKicking: false };

export const ClosingForm = (props: ClosingFormProps) => {
  const [closing, setClosing] = createSignal(NOTHING_CHOSEN);
  const change = (part: Partial<RoomClosing>): void => {
    setClosing((previous) => ({ ...previous, ...part }));
  };
  const close = (): void => {
    props.onClose(closing());
    setClosing(NOTHING_CHOSEN);
  };
  return (
    <div class={styles['form']}>
      <CheckField
        title="Kick everybody out"
        isChecked={closing().isKicking}
        onChange={(isKicking) => change({ isKicking })}
      />
      <CheckField
        title="Put a doorbell on the door"
        isChecked={closing().isLocking}
        onChange={(isLocking) => change({ isLocking })}
      />
      <CheckField
        title="Replace the name and description"
        isChecked={closing().isRenaming}
        onChange={(isRenaming) => change({ isRenaming })}
      />
      <p class={styles['text']}>This also removes the tags of the room.</p>
      <ButtonRow>
        <PushButton isMainAction isDisabled={!Object.values(closing()).includes(true)} onPress={close}>
          Close this room
        </PushButton>
      </ButtonRow>
    </div>
  );
};
