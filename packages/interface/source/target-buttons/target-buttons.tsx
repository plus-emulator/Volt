import { For } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { TargetButton } from '../contributions.ts';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { followSource } from '../follow-source.ts';
import { useWording } from '../window-texts.tsx';

interface TargetButtonsProps<Target> {
  readonly buttons: ContributionList<TargetButton<Target>>;
  readonly target: Target;
}

export const TargetButtons = <Target,>(props: TargetButtonsProps<Target>) => {
  const write = useWording();
  const buttons = followSource(props.buttons, ({ entries }) => entries);
  const visibleButtons = () => buttons().filter(({ isVisible }) => isVisible?.(props.target) ?? true);
  return (
    <For each={visibleButtons()}>
      {({ onPress, title }) => <MenuCommand onPress={() => onPress(props.target)}>{write(title)}</MenuCommand>}
    </For>
  );
};
