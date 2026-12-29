import { For } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { ToolbarButton as ContributedButton } from '../contributions.ts';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';

interface ContributedButtonsProps {
  readonly buttons: ContributionList<ContributedButton>;
}

export const ContributedButtons = (props: ContributedButtonsProps) => {
  const buttons = followSource(props.buttons, ({ entries }) => entries);
  const visibleButtons = () => buttons().filter(({ isVisible }) => isVisible());
  return (
    <For each={visibleButtons()}>
      {({ count, iconUrl, onPress, title }) => (
        <ToolbarButton icon={<img src={iconUrl} alt="" />} title={title} onPress={onPress}>
          <CountBadge count={count()} label={title} />
        </ToolbarButton>
      )}
    </For>
  );
};
