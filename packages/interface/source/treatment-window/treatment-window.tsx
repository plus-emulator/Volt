import { createMemo, For, Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createTreatmentChoice, type TreatmentChoice } from './create-treatment-choice.ts';
import { describeTreatment } from './describe-treatment.ts';
import styles from './treatment-window.module.css';

interface TreatmentWindowProps {
  readonly title: string;
  readonly choices: readonly TreatmentChoice[];
  readonly prompt: string;
  readonly emptyNotice: string;
  readonly onTreat: (id: number) => void;
  readonly onClose: () => void;
}

export const TreatmentWindow = (props: TreatmentWindowProps) => {
  const readText = useWindowTexts();
  const choices = createMemo(() => props.choices);
  const { asked, choose, confirmation } = createTreatmentChoice(choices);
  const introduction = () => confirmation.notice() || (choices().length > 0 ? props.prompt : props.emptyNotice);
  return (
    <Show
      when={asked()}
      fallback={
        <Panel title={props.title} onClose={props.onClose}>
          <PanelBody>
            <p class={styles['prompt']}>{introduction()}</p>
            <div class={styles['choices']}>
              <For each={choices()} keyed={({ id }) => id}>
                {(choice) => <PushButton onPress={() => choose(choice().id)}>{choice().title}</PushButton>}
              </For>
            </div>
          </PanelBody>
        </Panel>
      }
    >
      {(choice) => {
        const question = createMemo(() => describeTreatment(readText, choice()));
        return (
          <QuestionPanel
            title={question().title}
            look="product"
            picture={
              <Loading>
                <FigureImage avatar={choice().pet} />
              </Loading>
            }
            warning={question().warning}
            refusal={readText('useproduct.widget.cancel')}
            consent={question().consent}
            isDisabled={confirmation.stage() === 'waiting'}
            onRefuse={confirmation.cancel}
            onConsent={() => confirmation.send(() => props.onTreat(choice().id))}
          >
            {question().text}
          </QuestionPanel>
        );
      }}
    </Show>
  );
};
