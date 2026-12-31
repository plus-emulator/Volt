import { DISC_CATEGORY, type Inventory, type OwnedFurniture, type Song } from '@volt/world';
import { createEffect } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { MusicControls } from '../music-controls.ts';

export type DiscSongFinder = (furniture: OwnedFurniture) => Song | undefined;

const isDisc = ({ category }: OwnedFurniture): boolean => category === DISC_CATEGORY;

export const followDiscSongs = (inventory: Inventory, controls: MusicControls): DiscSongFinder => {
  const hasDiscs = followSource(inventory, ({ furniture }) => furniture?.values().some(isDisc) ?? false);
  const discs = followSource(controls.music, (music) => music.discs);
  const songs = followSource(controls.music, (music) => music.songs);
  createEffect(hasDiscs, (areDiscsOwned) => {
    if (areDiscsOwned) controls.requestDiscs();
  });
  return (furniture) => {
    const disc = isDisc(furniture) ? discs().find(({ discId }) => discId === furniture.id) : undefined;
    return disc && songs().get(disc.songId);
  };
};
