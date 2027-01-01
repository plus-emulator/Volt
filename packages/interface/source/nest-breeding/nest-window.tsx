import type { NestQuestion } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { BabyChances } from './baby-chances.tsx';
import { NestAlert } from './nest-alert.tsx';
import { NestParentCard } from './nest-parent-card.tsx';
import styles from './nest-breeding.module.css';

interface NestWindowProps {
  readonly question: NestQuestion;
  readonly care: CompanionControls['care'];
}

const NEST_RULES: WindowRules = { size: [320, 'auto'], place: 'center', isKeptInside: true };
const LONGEST_NAME = 15;

export const NestWindow = (props: NestWindowProps) => {
  const readText = useWindowTexts();
  const [name, setName] = createSignal('');
  const [isNameless, setIsNameless] = createSignal(false);
  const parents = () => [props.question.firstParent, props.question.secondParent];
  const cancel = (): void => props.care.cancelNest(props.question.nestId);
  const breed = (): void => {
    const { firstParent, nestId, secondParent } = props.question;
    const chosen = name().trim();
    if (!chosen) setIsNameless(true);
    else props.care.confirmNest(nestId, chosen, { petId: firstParent.petId, partnerId: secondParent.petId });
  };
  return (
    <Panel title={readText('breedpets.confirmation.widget.title')} rules={NEST_RULES} onClose={cancel}>
      <div class={styles['nest']}>
        <p>{readText('breedpets.confirmation.widget.request')}</p>
        <div class={styles['parents']}>
          <For each={parents()} keyed={({ petId }) => petId}>
            {(parent) => <NestParentCard parent={parent()} />}
          </For>
        </div>
        <label class={styles['naming']}>
          <strong>{readText('breedpets.confirmation.widget.baby.name')}</strong>
          <TextField
            type="text"
            label={readText('breedpets.confirmation.widget.baby.name')}
            hint=""
            text={name()}
            longestText={LONGEST_NAME}
            onInput={setName}
            onEnter={breed}
          />
        </label>
        <BabyChances chances={props.question.chances} babyTypeId={props.question.babyTypeId} />
        <div class={styles['buttons']}>
          <PushButton onPress={breed}>{readText('breedpets.confirmation.widget.button.breed')}</PushButton>
          <LinkButton onPress={cancel}>{readText('breedpets.confirmation.widget.button.cancel')}</LinkButton>
        </div>
      </div>
      <Show when={isNameless()}>
        <NestAlert problem="nameless" onClose={() => setIsNameless(false)} />
      </Show>
    </Panel>
  );
};
