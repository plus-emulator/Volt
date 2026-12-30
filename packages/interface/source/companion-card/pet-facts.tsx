import type { Avatar, PetCondition } from '@volt/world';
import { createEffect, Loading, Show } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { followCondition } from './follow-condition.ts';
import { PetGauges } from './pet-gauges.tsx';
import { PetStanding } from './pet-standing.tsx';
import styles from './pet-facts.module.css';
import { PlantFacts } from './plant-facts.tsx';

interface PetFactsProps {
  readonly pet: Avatar;
  readonly breed: string;
  readonly controls: CompanionControls;
}

const ConditionFacts = (props: { readonly condition: PetCondition }) => (
  <Show when={props.condition.plant} fallback={<PetGauges condition={props.condition} />}>
    {(plant) => <PlantFacts plant={plant()} />}
  </Show>
);

export const PetFacts = (props: PetFactsProps) => {
  const { commands, companions } = props.controls;
  const readText = useWindowTexts();
  const condition = followCondition(companions, () => props.pet.accountId);
  createEffect(() => props.pet.accountId, commands.requestCondition);
  return (
    <div class={styles['facts']}>
      <Show when={!condition()?.plant}>
        <p class={styles['breed']}>{props.breed}</p>
      </Show>
      <div class={styles['looks']}>
        <span class={styles['picture']}>
          <Loading>
            <FigureImage avatar={props.pet} />
          </Loading>
        </span>
        <Show when={condition()}>{(shown) => <PetStanding pet={props.pet} condition={shown()} />}</Show>
      </div>
      <Show when={condition()}>
        {(shown) => (
          <>
            <ConditionFacts condition={shown()} />
            <p class={styles['line']}>{readText('pet.age', { age: shown().ageInDays })}</p>
          </>
        )}
      </Show>
      <p class={styles['line']}>{readText('infostand.text.petowner', { name: props.pet.owner?.name ?? '' })}</p>
    </div>
  );
};
