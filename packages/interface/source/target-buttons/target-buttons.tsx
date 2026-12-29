import { For } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { TargetButton } from '../contributions.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface TargetButtonsProps<Target> {
  readonly buttons: ContributionList<TargetButton<Target>>;
  readonly target: Target;
}

export const TargetButtons = <Target,>(props: TargetButtonsProps<Target>) => {
  const buttons = followSource(props.buttons, ({ entries }) => entries);
  const visibleButtons = () => buttons().filter(({ isVisible }) => isVisible?.(props.target) ?? true);
  return (
    <For each={visibleButtons()}>
      {({ onPress, title }) => <PushButton onPress={() => onPress(props.target)}>{title}</PushButton>}
    </For>
  );
};
