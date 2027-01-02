import { Portal } from '@solidjs/web';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-confirmation.module.css';

interface RoomConfirmationProps {
  readonly title: string;
  readonly text: string;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

const CONFIRMATION_RULES: WindowRules = { size: [215, 203], place: 'center' };

export const RoomConfirmation = (props: RoomConfirmationProps) => {
  const readText = useWindowTexts();
  return (
    <Portal>
      <Panel title={props.title} rules={CONFIRMATION_RULES} onClose={props.onClose}>
        <div class={styles['confirmation']} data-part="danger">
          <p class={styles['text']}>{props.text}</p>
          <PushButton
            isMainAction
            onPress={() => {
              props.onClose();
              props.onConfirm();
            }}
          >
            {readText('generic.ok')}
          </PushButton>
        </div>
      </Panel>
    </Portal>
  );
};
