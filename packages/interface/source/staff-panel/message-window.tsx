import { createSignal } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { followStaffAnswer } from './follow-staff-answer.ts';
import styles from './message-window.module.css';
import type { StaffPageProps } from './staff-page-props.ts';
import { StaffAlert } from './staff-alert.tsx';
import { StaffTextField } from './staff-text-field.tsx';

interface MessageWindowProps extends StaffPageProps {
  readonly id: number;
}

const MESSAGE_RULES: WindowRules = { size: [212, 168], place: [60, 4], margins: [25, 6, 7] };

export const MessageWindow = (props: MessageWindowProps) => {
  const { commands, desk, windows } = props.controls.staff;
  const [text, setText] = createSignal('');
  const [problem, setProblem] = createSignal<string>();
  const record = followStaffAnswer(desk, 'player', props.id).playerRecord;
  const close = (): void => windows.closeWindow('message', props.id);
  const send = (): void => {
    if (text().trim() === '') {
      setProblem('You must input a message to the user');
      return;
    }
    commands.punish({ accountId: props.id, sanction: 'message', text: text().trim(), topicId: 0 });
    close();
  };
  return (
    <Panel title={`Msg To: ${record()?.name ?? ''}`} frame="blue" rules={MESSAGE_RULES} onClose={close}>
      <div class={styles['message']}>
        <StaffTextField
          hint="Type your message here or select one of the predefined texts."
          text={text()}
          readyTexts={desk.playerTexts}
          onChange={setText}
        />
        <PushButton onPress={send}>Send message</PushButton>
        <StaffAlert text={problem()} onClose={() => setProblem(undefined)} />
      </div>
    </Panel>
  );
};
