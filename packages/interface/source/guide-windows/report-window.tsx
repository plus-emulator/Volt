import { createSignal, Show } from 'solid-js';
import etchedStyles from '../etched-box/etched-box.module.css';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './guide-windows.module.css';
import { LargeChoice } from './large-choice.tsx';

interface ReportWindowProps {
  readonly onSend: (text: string) => void;
  readonly onClose: () => void;
}

const LONGEST_REPORT = 255;
const REPORT_RULES: WindowRules = {
  size: [282, 'auto'],
  place: [412, 80],
  margins: [35, 6, 20],
  dragArea: 'title',
  isRefitted: true,
};

export const ReportWindow = (props: ReportWindowProps) => {
  loadPanelArt('etched-box');
  const readText = useWindowTexts();
  const fieldLook = useEtchedField();
  const [text, setText] = createSignal('');
  const [isEmpty, setIsEmpty] = createSignal(false);
  const send = (): void => {
    const report = text().trim();
    if (report === '') setIsEmpty(true);
    else props.onSend(report);
  };
  return (
    <Panel
      title={readText('guide.help.request.emergency.title')}
      frame="illumina"
      rules={REPORT_RULES}
      onClose={props.onClose}
    >
      <div class={styles['form']}>
        <p>{readText('guide.help.request.emergency.desc')}</p>
        <Show when={isEmpty()}>
          <p class={styles['mistake']} role="alert">
            {readText('guide.help.request.emergency.desc.error')}
          </p>
        </Show>
        <div class={[styles['message'], fieldLook]}>
          <LongTextField
            label={readText('guide.help.request.emergency.heading')}
            hint={readText('guide.help.request.emergency.input.empty')}
            text={text()}
            longestText={LONGEST_REPORT}
            isFocusedAtOpen
            onInput={setText}
          />
        </div>
        <div class={[etchedStyles['box'], styles['urgency']]}>
          <b>{readText('guide.help.request.emergency.help.title')}</b>
          <LargeChoice onPress={send}>{readText('guide.help.request.user.create.input.button')}</LargeChoice>
        </div>
        <LinkButton onPress={props.onClose}>{readText('guide.help.request.user.create.cancel.link')}</LinkButton>
      </div>
    </Panel>
  );
};
