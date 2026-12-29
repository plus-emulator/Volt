import type { RoomListing } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

export interface CardSpot {
  readonly listing: Accessor<RoomListing | undefined>;
  readonly isOpen: Accessor<boolean>;
  readonly moveTo: (listing: RoomListing) => void;
  readonly noteOpen: (isOpen: boolean) => void;
}

export const createCardSpot = (): CardSpot => {
  const [listing, setListing] = createSignal<RoomListing>();
  const [isOpen, setIsOpen] = createSignal(false);
  return { listing, isOpen, moveTo: setListing, noteOpen: setIsOpen };
};
