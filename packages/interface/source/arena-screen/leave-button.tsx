import { createSignal, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './leave-button.module.css';

const QUESTION_RULES: WindowRules = { size: [270, 163], place: 'center' };

export const LeaveButton = (props: { readonly onLeave: () => void }) => {
  const readText = useWindowTexts();
  const [isAsking, setIsAsking] = createSignal(false);
  const stay = (): void => {
    setIsAsking(false);
  };
  return (
    <>
      <button
        class={styles['leave']}
        type="button"
        aria-label={readText('snowwar.exit.yes')}
        title={readText('snowwar.exit.yes')}
        onClick={() => setIsAsking(true)}
      />
      <Show when={isAsking()}>
        <Panel title={readText('snowwar.exit.title')} rules={QUESTION_RULES} onClose={stay}>
          <div class={styles['question']}>
            <p>{readText('snowwar.exit.confirmation')}</p>
            <PushButton onPress={stay}>{readText('snowwar.exit.no')}</PushButton>
            <PushButton onPress={props.onLeave}>{readText('snowwar.exit.yes')}</PushButton>
          </div>
        </Panel>
      </Show>
    </>
  );
};
