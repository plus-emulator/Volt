import { findFurniturePermissions, findFurnitureSource } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { RoomControls } from '../room-controls.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { ChestContents } from './chest-facts.tsx';
import { BillboardForm } from './billboard-form.tsx';
import styles from './furniture-card.module.css';
import { DiscSong } from './disc-song.tsx';
import { FurnitureCommands } from './furniture-commands.tsx';
import { FurnitureFacts } from './furniture-facts.tsx';
import { FurnitureGroup } from './furniture-group.tsx';
import { FurnitureOrigin } from './furniture-origin.tsx';
import { FurniturePurchase } from './furniture-purchase.tsx';
import { FurnitureShowcase } from './furniture-showcase.tsx';
import { FurnitureTitle } from './furniture-title.tsx';
import { PlayingSong } from './playing-song.tsx';

interface FurnitureCardProps {
  readonly furniture: SelectedFurniture;
  readonly controls: RoomControls;
}

export const FurnitureCard = (props: FurnitureCardProps) => {
  const { building, contents, contributions, groups, music, player, profile, room, selection } = props.controls;
  const rightsLevel = followSource(room, (followedRoom) => followedRoom.rightsLevel);
  const permissions = createMemo(() => {
    rightsLevel();
    return findFurniturePermissions(room, player, props.furniture);
  });
  return (
    <SelectionCard
      label="Selected furniture"
      title={<FurnitureTitle furniture={props.furniture} loadDescriber={building.loadDescriber} />}
      commands={<FurnitureCommands furniture={props.furniture} permissions={permissions()} controls={props.controls} />}
      source={findFurnitureSource(props.furniture.id)}
      onClose={selection.deselect}
    >
      <FurnitureShowcase furniture={props.furniture} controls={props.controls} />
      <FurnitureOrigin
        furniture={props.furniture}
        building={building}
        locateImage={contents.locateImage}
        onOpenProfile={profile.open}
      />
      <FurnitureFacts furniture={props.furniture} />
      <Show when={building.isMusicPlayer(props.furniture)}>
        <PlayingSong music={music.music} />
      </Show>
      <Show when={building.findDiscSongId(props.furniture)}>
        {(songId) => <DiscSong songId={songId()} controls={music} />}
      </Show>
      <Show when={permissions().canChangeBillboard && building.isBillboard(props.furniture)}>
        <BillboardForm
          billboard={props.furniture.billboard}
          onSave={(billboard) => building.saveBillboard(props.furniture.id, billboard)}
        />
      </Show>
      <Show when={props.furniture.groupLook?.id}>
        {(groupId) => <FurnitureGroup groupId={groupId()} controls={groups} />}
      </Show>
      <FurniturePurchase furniture={props.furniture} building={building} />
      <Show when={props.furniture.chest}>
        {(chest) => <ChestContents amount={chest().amount} typeId={props.furniture.typeId} controls={contents} />}
      </Show>
      <Show when={permissions().canSeeId}>
        <p class={styles['fact']}>id: {props.furniture.id}</p>
      </Show>
      <PlacedParts parts={contributions.parts.furnitureCard} place={{ furniture: props.furniture }} />
    </SelectionCard>
  );
};
