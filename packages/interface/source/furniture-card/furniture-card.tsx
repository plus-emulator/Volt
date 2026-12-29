import { createMemo, Loading, Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { GroupBadgeButton } from '../group-badge-button/group-badge-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import styles from './furniture-card.module.css';
import { FurniturePicture } from './furniture-picture.tsx';

interface FurnitureCardProps {
  readonly furniture: SelectedFurniture;
  readonly controls: RoomControls;
  readonly canBuild: boolean;
}

export const FurnitureCard = (props: FurnitureCardProps) => {
  const { building, contributions, groups, profile, selection } = props.controls;
  const describer = createMemo(() => building.loadDescriber());
  return (
    <SelectionCard
      label="Selected furniture"
      title={<Loading fallback="…">{describer()(props.furniture).title}</Loading>}
      commands={
        <>
          <Show when={props.canBuild}>
            <PushButton onPress={() => building.carryFromRoom(props.furniture)}>Move</PushButton>
            <Show when={props.furniture.kind === 'floor'}>
              <PushButton onPress={() => building.turn(props.furniture)}>Rotate</PushButton>
            </Show>
            <PushButton onPress={() => building.pickUp(props.furniture)}>Pick up</PushButton>
          </Show>
          <PushButton onPress={() => building.use(props.furniture)}>Use</PushButton>
          <TargetButtons buttons={contributions.buttons.furniture} target={props.furniture} />
        </>
      }
      onClose={selection.deselect}
    >
      <div class={styles['picture']}>
        <Loading>
          <FurniturePicture furniture={props.furniture} loadFurniturePainter={building.loadFurniturePainter} />
        </Loading>
      </div>
      <Show when={props.furniture.ownerName}>
        {(ownerName) => (
          <button class={styles['owner']} type="button" onClick={() => profile.open(props.furniture.ownerId)}>
            Owner: {ownerName()}
          </button>
        )}
      </Show>
      <Show when={props.furniture.groupId}>
        {(groupId) => (
          <GroupBadgeButton groupId={groupId()} title="Click here to open Group Info" controls={groups}>
            Group Info
          </GroupBadgeButton>
        )}
      </Show>
    </SelectionCard>
  );
};
