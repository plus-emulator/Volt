import type { PollChoice } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';

interface SeveralChoicesProps {
  readonly title: string;
  readonly choices: readonly Pick<PollChoice, 'title' | 'value'>[];
  readonly chosen: readonly string[];
  readonly onChange: (chosen: readonly string[]) => void;
}

export const SeveralChoices = (props: SeveralChoicesProps) => {
  const toggle = (value: string, isChosen: boolean): void =>
    props.onChange(
      props.choices
        .map((choice) => choice.value)
        .filter((choice) => (choice === value ? isChosen : props.chosen.includes(choice))),
    );
  return (
    <>
      <strong>{props.title}</strong>
      <For each={props.choices}>
        {(choice) => (
          <CheckField
            title={choice.title}
            isChecked={props.chosen.includes(choice.value)}
            onChange={(isChosen) => toggle(choice.value, isChosen)}
          />
        )}
      </For>
    </>
  );
};
