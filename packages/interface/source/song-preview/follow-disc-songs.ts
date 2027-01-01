import { DISC_CATEGORY, type Inventory, type OwnedFurniture, type Song } from '@volt/world';
import { createEffect, createMemo } from 'solid-js';
import { followOwnedFurniture } from '../follow-owned-furniture.ts';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';

export type DiscSongFinder = (furniture: OwnedFurniture) => Song | undefined;

const isDisc = ({ category }: OwnedFurniture): boolean => category === DISC_CATEGORY;

export const followDiscSongs = (inventory: Inventory, controls: MusicControls): DiscSongFinder => {
  const ownedFurniture = followOwnedFurniture(inventory);
  const hasDiscs = createMemo(() => ownedFurniture()?.values().some(isDisc) ?? false);
  const discs = followSource(controls.music, (music) => music.discs);
  const songs = followSource(controls.music, (music) => music.songs);
  createEffect(hasDiscs, (areDiscsOwned) => {
    if (areDiscsOwned) controls.commands.requestDiscs();
  });
  return (furniture) => {
    const disc = isDisc(furniture) ? discs().find(({ discId }) => discId === furniture.id) : undefined;
    return disc && songs().get(disc.songId);
  };
};
