import { findFurniturePermissions, findFurnitureSource } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { ChestContents } from './chest-facts.tsx';
import { BillboardForm } from './billboard-form.tsx';
import { type BillboardKey, readBillboardTexts, writeBillboardTexts } from './billboard-texts.ts';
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
  readonly controls: HotelControls;
}

const followPermissions = (props: FurnitureCardProps) => {
  const { player, room } = props.controls;
  const rightsLevel = followSource(room, (followedRoom) => followedRoom.rightsLevel);
  const isPlayTest = followSource(room, (followedRoom) => followedRoom.isPlayTest);
  return createMemo(() => {
    rightsLevel();
    isPlayTest();
    return findFurniturePermissions(room, player, props.furniture);
  });
};

const findOwnRental = ({ controls, furniture }: FurnitureCardProps): SelectedFurniture['rental'] =>
  furniture.ownerId === controls.player.details?.id ? furniture.rental : undefined;

const createBillboardDraft = (props: FurnitureCardProps, isAllowed: () => boolean) => {
  const { building } = props.controls;
  const canChange = () => isAllowed() && building.isBillboard(props.furniture);
  const [texts, setTexts] = createSignal(() => writeBillboardTexts(props.furniture.billboard));
  const change = (key: BillboardKey, text: string): void => {
    setTexts((current) => ({ ...current, [key]: text }));
  };
  const save = (): void => {
    const billboard = readBillboardTexts(texts(), props.furniture.billboard);
    setTexts(writeBillboardTexts(billboard));
    building.saveBillboard(props.furniture.id, billboard);
  };
  return { canChange, texts, change, save };
};

export const FurnitureCard = (props: FurnitureCardProps) => {
  const { building, contributions, groups, locateImage, music, profile, selection } = props.controls;
  const permissions = followPermissions(props);
  const billboard = createBillboardDraft(props, () => permissions().canChangeBillboard);
  return (
    <SelectionCard
      label="Selected furniture"
      title={<FurnitureTitle furniture={props.furniture} loadDescriber={building.loadDescriber} />}
      commands={
        <FurnitureCommands
          furniture={props.furniture}
          permissions={permissions()}
          controls={props.controls}
          onSaveBillboard={billboard.canChange() ? billboard.save : undefined}
        />
      }
      source={findFurnitureSource(props.furniture.id)}
      onClose={selection.deselect}
    >
      <FurnitureShowcase furniture={props.furniture} controls={props.controls} />
      <FurnitureOrigin
        furniture={props.furniture}
        openPanel={props.controls.openPanel}
        locateImage={locateImage}
        onOpenProfile={profile.commands.open}
      />
      <FurnitureFacts furniture={props.furniture} rental={findOwnRental(props)} />
      <Show when={building.isMusicPlayer(props.furniture)}>
        <PlayingSong music={music.music} />
      </Show>
      <Show when={building.findDiscSongId(props.furniture)}>
        {(songId) => <DiscSong songId={songId()} controls={music} />}
      </Show>
      <Show when={props.furniture.groupLook?.id}>
        {(groupId) => <FurnitureGroup groupId={groupId()} controls={groups} />}
      </Show>
      <FurniturePurchase furniture={{ ...props.furniture, rental: findOwnRental(props) }} controls={props.controls} />
      <Show when={props.furniture.chest}>
        {(chest) => <ChestContents amount={chest().amount} furniture={props.furniture} building={building} />}
      </Show>
      <Show when={permissions().canSeeId}>
        <p class={styles['fact']}>id: {props.furniture.id}</p>
      </Show>
      <Show when={billboard.canChange()}>
        <BillboardForm texts={billboard.texts()} onChange={billboard.change} />
      </Show>
      <PlacedParts parts={contributions.parts.furnitureCard} place={{ furniture: props.furniture }} />
    </SelectionCard>
  );
};
