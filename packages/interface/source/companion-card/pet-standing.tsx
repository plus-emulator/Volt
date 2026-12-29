import { type Avatar, findPetSpecies, type PetCondition } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './pet-facts.module.css';

interface PetStandingProps {
  readonly pet: Avatar;
  readonly condition: PetCondition;
}

const findRidingSkill = ({ level, skillLevels }: PetCondition): number =>
  skillLevels.filter((skillLevel) => skillLevel > 0 && level >= skillLevel).length;

export const PetStanding = (props: PetStandingProps) => (
  <Show when={!props.condition.plant}>
    <div class={styles['standing']}>
      <b class={styles['level']}>
        Level {props.condition.level}/{props.condition.highestLevel}
      </b>
      <Show when={findPetSpecies(props.pet) === 'horse'}>
        <span class={styles['skill']}>Jump Skill</span>
        <ArtIcon
          name={`skill-level-${findRidingSkill(props.condition)}`}
          title={`${findRidingSkill(props.condition)} of 4`}
        />
      </Show>
    </div>
  </Show>
);
