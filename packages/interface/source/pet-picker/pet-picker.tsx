import type { Avatar } from '@volt/world';
import { createEffect, For, onSettled } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import type { HotelControls } from '../hotel-controls.ts';

interface PetPickerProps {
  readonly pets: readonly Avatar[];
  readonly controls: Pick<HotelControls, 'selection' | 'view'>;
  readonly nameCommand: (pet: Avatar) => string;
  readonly onPick: (petId: number) => void;
  readonly onClose: () => void;
}

export const PetPicker = (props: PetPickerProps) => {
  const { selection, view } = props.controls;
  createEffect(
    () => `${selection.avatar()?.roomIndex} ${selection.furniture()?.id}`,
    (selected, previous) => {
      if (previous !== undefined && previous !== selected) props.onClose();
    },
  );
  createEffect(selection.isMenuOpen, (isOpen, wasOpen) => {
    if (isOpen && wasOpen === false) props.onClose();
  });
  onSettled(selection.closeMenu);
  return (
    <For each={props.pets} keyed={({ accountId }) => accountId}>
      {(pet) => (
        <AvatarMenu isPet avatar={pet()} followAvatar={view.followAvatar}>
          <MenuCommand onPress={() => props.onPick(pet().accountId)}>{props.nameCommand(pet())}</MenuCommand>
        </AvatarMenu>
      )}
    </For>
  );
};
