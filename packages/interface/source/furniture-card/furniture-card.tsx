import { findFurniturePermissions, findFurnitureSource } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { GroupBadgeButton } from '../group-badge-button/group-badge-button.tsx';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { BillboardForm } from './billboard-form.tsx';
import styles from './furniture-card.module.css';
import { FurnitureCommands } from './furniture-commands.tsx';
import { FurnitureFacts } from './furniture-facts.tsx';
import { FurnitureOrigin } from './furniture-origin.tsx';
import { FurniturePicture } from './furniture-picture.tsx';
import { FurniturePurchase } from './furniture-purchase.tsx';
import { LimitedPlate } from './limited-plate.tsx';
import { PlayingSong } from './playing-song.tsx';

interface FurnitureCardProps {
  readonly furniture: SelectedFurniture;
  readonly controls: RoomControls;
}

export const FurnitureCard = (props: FurnitureCardProps) => {
  const { building, contributions, groups, music, player, profile, room, selection } = props.controls;
  const describer = createMemo(() => building.loadDescriber());
  const rightsLevel = followSource(room, (followedRoom) => followedRoom.rightsLevel);
  const permissions = createMemo(() => {
    rightsLevel();
    return findFurniturePermissions(room, player, props.furniture);
  });
  return (
    <SelectionCard
      label="Selected furniture"
      title={<Loading fallback="…">{describer()(props.furniture).title}</Loading>}
      commands={<FurnitureCommands furniture={props.furniture} permissions={permissions()} controls={props.controls} />}
      source={findFurnitureSource(props.furniture.id)}
      onClose={selection.deselect}
    >
      <div class={styles['picture']}>
        <Loading>
          <FurniturePicture furniture={props.furniture} loadFurniturePainter={building.loadFurniturePainter} />
        </Loading>
        <Show when={props.furniture.limitedEdition}>
          {(edition) => <LimitedPlate serialNumber={edition().serialNumber} seriesSize={edition().seriesSize} />}
        </Show>
      </div>
      <FurnitureOrigin furniture={props.furniture} building={building} onOpenProfile={profile.open} />
      <FurnitureFacts furniture={props.furniture} />
      <Show when={building.isMusicPlayer(props.furniture)}>
        <PlayingSong music={music.music} />
      </Show>
      <Show when={permissions().canChangeBillboard && building.isBillboard(props.furniture)}>
        <BillboardForm
          billboard={props.furniture.billboard}
          onSave={(billboard) => building.saveBillboard(props.furniture.id, billboard)}
        />
      </Show>
      <Show when={props.furniture.groupId}>
        {(groupId) => (
          <GroupBadgeButton groupId={groupId()} title="Click here to open Group Info" controls={groups}>
            Group Info
          </GroupBadgeButton>
        )}
      </Show>
      <FurniturePurchase furniture={props.furniture} building={building} />
      <Show when={permissions().canSeeId}>
        <p class={styles['fact']}>id: {props.furniture.id}</p>
      </Show>
      <PlacedParts parts={contributions.parts.furnitureCard} place={{ furniture: props.furniture }} />
    </SelectionCard>
  );
};
