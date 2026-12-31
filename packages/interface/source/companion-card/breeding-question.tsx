import type { Avatar } from '@volt/world';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { BreedingPlant } from './breeding-plant.tsx';
import styles from './plant-breeding.module.css';

interface BreedingQuestionProps {
  readonly plant: Avatar;
  readonly partner: Avatar;
  readonly onRefuse: () => void;
  readonly onConsent: () => void;
}

const BREEDING_RULES: WindowRules = { size: [274, 'auto'], place: 'center' };

export const BreedingQuestion = (props: BreedingQuestionProps) => {
  const readText = useWindowTexts();
  return (
    <Panel
      title={readText('breedpets.widget.title', { name: props.plant.name })}
      rules={BREEDING_RULES}
      onClose={props.onRefuse}
    >
      <div class={styles['breeding']}>
        <p>{readText('breedpets.widget.text')}</p>
        <p class={styles['info']}>{readText('breedpets.widget.info')}</p>
        <div class={styles['plants']}>
          <BreedingPlant plant={props.plant} />
          <BreedingPlant plant={props.partner} />
        </div>
        <div class={styles['buttons']}>
          <PushButton onPress={props.onRefuse}>{readText('breedpets.widget.cancel')}</PushButton>
          <LookButton look="thick" isMainAction onPress={props.onConsent}>
            {readText('breedpets.widget.use')}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
