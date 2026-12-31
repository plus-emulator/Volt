import { findPetSpecies } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { describeTreatment, type TreatmentChoice } from './describe-treatment.ts';
import { PatientPicture } from './patient-picture.tsx';
import { PlantQuestion } from './plant-question.tsx';

interface TreatmentQuestionProps {
  readonly choice: TreatmentChoice;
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
          picture={<PatientPicture pet={props.choice.pet} />}
          warning={question().warning}
          refusal={readText('useproduct.widget.cancel')}
          consent={question().consent}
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
        onRefuse={props.onRefuse}
        onConsent={props.onConsent}
      />
    </Show>
  );
};
