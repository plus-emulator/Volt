import type { ScreenMessage } from '@volt/world';
import { Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { BUTTON_KEYS, TITLE_KEYS } from './usual-texts.ts';
import styles from './wired-screens.module.css';

interface MessageScreenProps {
  readonly title: string;
  readonly message: ScreenMessage;
  readonly onAnswer: (input: string) => void;
}

export const MessageScreen = (props: MessageScreenProps) => {
  const readText = useWindowTexts();
  const buttonKeys = () => BUTTON_KEYS[props.message.kind];
  return (
    <Panel
      title={readText('wired.ui.room_source')}
      frame={`dialog-${props.message.kind}`}
      rules={{ place: 'center', isKeptInside: true }}
      onClose={() => props.onAnswer('close')}
    >
      <PanelBody>
        <strong>{props.title || readText(TITLE_KEYS[props.message.kind])}</strong>
        <p class={styles['message']}>{props.message.body}</p>
        <ButtonRow>
          <Show when={props.message.otherButton !== undefined}>
            <PushButton onPress={() => props.onAnswer('secondary')}>
              {props.message.otherButton || readText(buttonKeys().other)}
            </PushButton>
          </Show>
          <PushButton isMainAction onPress={() => props.onAnswer('primary')}>
            {props.message.mainButton || readText(buttonKeys().main)}
          </PushButton>
        </ButtonRow>
      </PanelBody>
    </Panel>
  );
};
