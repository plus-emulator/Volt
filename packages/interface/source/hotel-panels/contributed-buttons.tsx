import { For } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { ToolbarButton } from '../contributions.ts';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface ContributedButtonsProps {
  readonly buttons: ContributionList<ToolbarButton>;
}

export const ContributedButtons = (props: ContributedButtonsProps) => {
  const buttons = followSource(props.buttons, ({ entries }) => entries);
  const visibleButtons = () => buttons().filter(({ isVisible }) => isVisible());
  return (
    <For each={visibleButtons()}>
      {({ count, onPress, title }) => (
        <PushButton onPress={onPress}>
          {title}
          <CountBadge count={count()} label={title} />
        </PushButton>
      )}
    </For>
  );
};
