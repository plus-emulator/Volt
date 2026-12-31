import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChosenFigure } from './chosen-figure.ts';
import styles from './gender-buttons.module.css';
import type { Tailor } from './tailor.ts';

const GENDERS = [
  { gender: 'M', textKey: 'avatareditor.generic.boy' },
  { gender: 'F', textKey: 'avatareditor.generic.girl' },
] as const;

interface GenderButtonsProps {
  readonly chosen: ChosenFigure;
  readonly tailor: Tailor;
  readonly onChoose: (figure: ChosenFigure) => void;
}

export const GenderButtons = (props: GenderButtonsProps) => {
  const readText = useWindowTexts();
  const leftFigures = new Map<string, ChosenFigure>();
  const changeGender = (gender: string): void => {
    if (gender === props.chosen.gender) return;
    leftFigures.set(props.chosen.gender, props.chosen);
    props.onChoose(leftFigures.get(gender) ?? props.tailor.changeGender(props.chosen, gender));
  };
  return (
    <For each={GENDERS}>
      {({ gender, textKey }) => (
        <button
          class={styles['gender']}
          type="button"
          style={{ '--lit-icon': `var(--icon-gender-${gender})` }}
          aria-pressed={props.chosen.gender === gender ? 'true' : 'false'}
          onClick={() => changeGender(gender)}
        >
          <span class={styles['icon']}>
            <ArtIcon name={`gender-${gender}-off`} title="" />
          </span>
          <span class={styles['title']}>{readText(textKey)}</span>
        </button>
      )}
    </For>
  );
};
