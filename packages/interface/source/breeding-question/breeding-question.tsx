import { findPlant, type PlantPair, type Room } from '@volt/world';
import { Show } from 'solid-js';
import windowStyles from '../breeding-window/breeding-window.module.css';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { BreedingPlant } from './breeding-plant.tsx';
import styles from './breeding-question.module.css';

interface BreedingQuestionProps {
  readonly pair: PlantPair;
  readonly room: Room;
  readonly isRequest?: boolean;
  readonly onRefuse: () => void;
  readonly onConsent: () => void;
}

const BREEDING_RULES: WindowRules = { size: [274, 'auto'], place: 'center' };

export const BreedingQuestion = (props: BreedingQuestionProps) => {
  const readText = useWindowTexts();
  const plant = followSource(props.room, ({ avatars }) => findPlant(avatars, props.pair.petId));
  const partner = followSource(props.room, ({ avatars }) => findPlant(avatars, props.pair.partnerId));
  const partnerOwner = () => partner()?.owner?.name ?? '';
  return (
    <Panel
      title={readText('breedpets.widget.title', { name: plant()?.name ?? '' })}
      rules={BREEDING_RULES}
      onClose={props.onRefuse}
    >
      <div class={[windowStyles['window'], styles['breeding']]}>
        <p>
          {props.isRequest
            ? readText('breedpets.widget.request', { name: partnerOwner() })
            : readText('breedpets.widget.text')}
        </p>
        <p class={windowStyles['info']}>{readText('breedpets.widget.info')}</p>
        <div class={styles['plants']}>
          <Show when={plant()}>{(shown) => <BreedingPlant plant={shown()} />}</Show>
          <Show when={partner()}>{(shown) => <BreedingPlant plant={shown()} />}</Show>
        </div>
        <div class={styles['buttons']}>
          <PushButton onPress={props.onRefuse}>{readText('breedpets.widget.cancel')}</PushButton>
          <LookButton look="thick" isMainAction onPress={props.onConsent}>
            {readText(props.isRequest ? 'breedpets.widget.accept' : 'breedpets.widget.use')}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
