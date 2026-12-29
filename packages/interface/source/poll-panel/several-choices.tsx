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
    props.onChange(isChosen ? [...props.chosen, value] : props.chosen.filter((chosen) => chosen !== value));
  return (
    <>
      <strong>{props.title}</strong>
      <p>You can choose more than one.</p>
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
