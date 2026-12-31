import { findPetSpecies } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { TreatmentChoice } from './create-treatment-choice.ts';
import { describeTreatment } from './describe-treatment.ts';
import { PlantQuestion } from './plant-question.tsx';

interface TreatmentQuestionProps {
  readonly choice: TreatmentChoice;
  readonly isWaiting: boolean;
  readonly onRefuse: () => void;
  readonly onConsent: () => void;
}

export const TreatmentQuestionPanel = (props: TreatmentQuestionProps) => {
  const readText = useWindowTexts();
  const question = createMemo(() => describeTreatment(readText, props.choice));
  return (
    <Show
      when={findPetSpecies(props.choice.pet) === 'plant'}
      fallback={
        <QuestionPanel
          title={question().title}
          look="product"
          picture={
            <Loading>
              <FigureImage avatar={props.choice.pet} />
            </Loading>
          }
          warning={question().warning}
          refusal={readText('useproduct.widget.cancel')}
          consent={question().consent}
          isDisabled={props.isWaiting}
          onRefuse={props.onRefuse}
          onConsent={props.onConsent}
        >
          {question().text}
        </QuestionPanel>
      }
    >
      <PlantQuestion
        plant={props.choice.pet}
        question={question()}
        isDisabled={props.isWaiting}
        onRefuse={props.onRefuse}
        onConsent={props.onConsent}
      />
    </Show>
  );
};
