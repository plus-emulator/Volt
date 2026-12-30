import { createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './message-window.module.css';
import type { StaffPageProps } from './staff-page-props.ts';
import { StaffTextField } from './staff-text-field.tsx';

interface MessageWindowProps extends StaffPageProps {
  readonly id: number;
}

const MESSAGE_RULES: WindowRules = { size: [212, 168], place: [60, 4], margins: [25, 6, 7] };

export const MessageWindow = (props: MessageWindowProps) => {
  const { commands, desk } = props.controls.staff;
  const [text, setText] = createSignal('');
  const name = followSource(desk, ({ windows }) => {
    const record = windows.find((page) => page.kind === 'player' && page.id === props.id);
    return record?.kind === 'player' ? (record.record?.name ?? '') : '';
  });
  const close = (): void => desk.closeWindow('message', props.id);
  const send = (): void => {
    commands.punish(props.id, 'message', text().trim());
    close();
  };
  return (
    <Panel title={`Msg to: ${name()}`} frame="blue" rules={MESSAGE_RULES} onClose={close}>
      <div class={styles['message']}>
        <StaffTextField
          hint="Type your message here or select one of the predefined texts."
          text={text()}
          readyTexts={desk.playerTexts}
          onChange={setText}
        />
        <PushButton isDisabled={text().trim() === ''} onPress={send}>
          Send message
        </PushButton>
      </div>
    </Panel>
  );
};
