import { createMemo, Loading, Show } from 'solid-js';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import type { ContributionList } from '../contribution-list.ts';
import type { TargetButton } from '../contributions.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';

interface FurnitureCardProps {
  readonly furniture: SelectedFurniture;
  readonly building: BuildingControls;
  readonly canBuild: boolean;
  readonly buttons: ContributionList<TargetButton<SelectedFurniture>>;
  readonly onOpenGroup: (groupId: number) => void;
  readonly onClose: () => void;
}

export const FurnitureCard = (props: FurnitureCardProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  return (
    <SelectionCard
      label="Selected furniture"
      summary={
        <strong>
          <Loading fallback="…">{describer()(props.furniture).title}</Loading>
        </strong>
      }
      onClose={props.onClose}
    >
      <Show when={props.canBuild}>
        <PushButton onPress={() => props.building.carryFromRoom(props.furniture)}>Move</PushButton>
        <Show when={props.furniture.kind === 'floor'}>
          <PushButton onPress={() => props.building.turn(props.furniture)}>Rotate</PushButton>
        </Show>
        <PushButton onPress={() => props.building.pickUp(props.furniture)}>Pick up</PushButton>
      </Show>
      <PushButton onPress={() => props.building.use(props.furniture)}>Use</PushButton>
      <TargetButtons buttons={props.buttons} target={props.furniture} />
      <Show when={props.furniture.groupId}>
        {(groupId) => <PushButton onPress={() => props.onOpenGroup(groupId())}>Group</PushButton>}
      </Show>
    </SelectionCard>
  );
};
