import { For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { ChosenFigure } from './chosen-figure.ts';
import type { Tailor } from './tailor.ts';

const GENDERS = [
  { gender: 'F', title: 'Girl' },
  { gender: 'M', title: 'Boy' },
];

interface GenderButtonsProps {
  readonly chosen: ChosenFigure;
  readonly tailor: Tailor;
  readonly onChoose: (figure: ChosenFigure) => void;
}

export const GenderButtons = (props: GenderButtonsProps) => {
  const leftFigures = new Map<string, ChosenFigure>();
  const changeGender = (gender: string): void => {
    if (gender === props.chosen.gender) return;
    leftFigures.set(props.chosen.gender, props.chosen);
    props.onChoose(leftFigures.get(gender) ?? props.tailor.changeGender(props.chosen, gender));
  };
  return (
    <For each={GENDERS}>
      {({ gender, title }) => (
        <PushButton isPressed={props.chosen.gender === gender} onPress={() => changeGender(gender)}>
          {title}
        </PushButton>
      )}
    </For>
  );
};
