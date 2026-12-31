import type { Avatar } from '@volt/world';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { TreatmentQuestion } from './describe-treatment.ts';
import { PatientPicture } from './patient-picture.tsx';
import styles from './plant-question.module.css';

interface PlantQuestionProps {
  readonly plant: Avatar;
  readonly question: TreatmentQuestion;
  readonly onRefuse: () => void;
  readonly onConsent: () => void;
}

const PLANT_RULES: WindowRules = { size: [296, 'auto'], place: 'center', margins: [36, 3, 3] };

export const PlantQuestion = (props: PlantQuestionProps) => {
  const readText = useWindowTexts();
  return (
    <Panel title={props.question.title} rules={PLANT_RULES} onClose={props.onRefuse}>
      <div class={styles['treatment']}>
        <div class={styles['plant']}>
          <strong>{readText('useproduct.widget.monsterplant.plant.name', { name: props.plant.name })}</strong>
          <span class={styles['preview']}>
            <PatientPicture pet={props.plant} />
          </span>
          <span>
            {readText('useproduct.widget.monsterplant.plant.raritylevel', { level: props.plant.plantRarity })}
          </span>
          <span>
            {readText('useproduct.widget.monsterplant.plant.description', { name: props.plant.owner?.name ?? '' })}
          </span>
        </div>
        <div class={styles['story']}>
          <p>{props.question.text}</p>
          <i>{props.question.warning}</i>
        </div>
        <div class={styles['commands']}>
          <PushButton onPress={props.onRefuse}>{readText('useproduct.widget.cancel')}</PushButton>
          <LookButton look="thick" isMainAction onPress={props.onConsent}>
            {props.question.consent}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
