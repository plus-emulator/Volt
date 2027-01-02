import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { LargeButton } from '../large-button/large-button.tsx';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './report-step.module.css';

interface ReportStepProps {
  readonly name: 'players' | 'chat' | 'message' | 'summary';
  readonly heading: WindowTextKey;
  readonly text: WindowTextKey;
  readonly children?: SolidElement;
  readonly findProblem?: () => WindowTextKey | undefined;
  readonly onBack: () => void;
  readonly onContinue: () => void;
}

export const ReportStep = (props: ReportStepProps) => {
  const readText = useWindowTexts();
  const [problem, setProblem] = createSignal<WindowTextKey>();
  const isLast = () => props.name === 'summary';
  const goOn = (): void => {
    const found = props.findProblem?.();
    setProblem(found);
    if (!found) props.onContinue();
  };
  return (
    <div class={styles['step']} data-step={props.name}>
      <h3 class={styles['heading']}>{readText(props.heading)}</h3>
      <p class={styles['text']}>{readText(props.text)}</p>
      <div class={styles['body']}>{props.children}</div>
      <div class={styles['buttons']}>
        <LargeButton color="gray" onPress={props.onBack}>
          {readText('generic.back')}
        </LargeButton>
        <LargeButton color={isLast() ? 'red' : 'green'} onPress={goOn}>
          {readText(isLast() ? 'help.emergency.chat_report.submit.button' : 'help.emergency.main.submit.button')}
        </LargeButton>
      </div>
      <Show when={problem()}>
        {(key) => <PlainAlert text={readText(key())} onClose={() => setProblem(undefined)} />}
      </Show>
    </div>
  );
};
