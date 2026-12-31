import type { ScreenMessage } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { MarkedText } from '../marked-text/marked-text.tsx';
import { readMarkedText } from '../marked-text/read-marked-text.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { MessageContent } from './message-content.tsx';
import { BUTTON_KEYS, TITLE_KEYS } from './usual-texts.ts';

interface MessageScreenProps {
  readonly title: string;
  readonly message: ScreenMessage;
  readonly onAnswer: (input: string) => void;
}

const RULES: WindowRules = {
  size: [360, 254],
  place: 'center',
  margins: [50, 3, 3],
  isKeptInside: true,
};

export const MessageScreen = (props: MessageScreenProps) => {
  const readText = useWindowTexts();
  const body = createMemo(() => readMarkedText(props.message.body));
  const buttonKeys = () => BUTTON_KEYS[props.message.kind];
  const hasOtherButton = () => props.message.otherButton !== undefined;
  return (
    <Panel
      title={readText('wired.ui.room_source')}
      frame={`dialog-${props.message.kind}`}
      rules={RULES}
      onClose={() => props.onAnswer('close')}
    >
      <MessageContent
        kind={props.message.kind}
        hasOtherButton={hasOtherButton()}
        title={props.title || readText(TITLE_KEYS[props.message.kind])}
        body={<MarkedText runs={body()} />}
        buttons={
          <>
            <Show when={hasOtherButton()}>
              <PushButton onPress={() => props.onAnswer('secondary')}>
                {props.message.otherButton || readText(buttonKeys().other)}
              </PushButton>
            </Show>
            <PushButton isMainAction={props.message.kind !== 'notification'} onPress={() => props.onAnswer('primary')}>
              {props.message.mainButton || readText(buttonKeys().main)}
            </PushButton>
          </>
        }
      />
    </Panel>
  );
};
