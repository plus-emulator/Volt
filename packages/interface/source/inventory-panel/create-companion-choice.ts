import { canPlaceCompanion, type CompanionReference, type OwnedCompanion } from '@volt/world';
import { createMemo, createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { putNewFirst } from '../put-new-first.ts';
import { viewNewThings } from '../view-new-things.ts';
import { type CompanionQuery, EVERY_RARITY, EVERY_TYPE, findCompanions } from './find-companions.ts';

type CompanionSources = Pick<HotelControls, 'companions' | 'newThings' | 'room'>;

export const createCompanionChoice = (controls: CompanionSources, kind: CompanionReference['kind']) => {
  const { commands, companions } = controls.companions;
  const ownedById = followSource(companions, () => companions.findOwned(kind));
  const { firstIds, markSeen, newIds } = viewNewThings(controls.newThings, kind);
  const [query, setQuery] = createSignal<CompanionQuery>({
    text: '',
    typeId: EVERY_TYPE,
    rarity: EVERY_RARITY,
    location: 'any',
  });
  const [selectedId, setSelectedId] = createSignal<number>();
  const owned = createMemo(() => ownedById()?.values().toArray());
  const petNames = createMemo(() => (kind === 'pet' ? controls.companions.loadPetNames() : undefined));
  const shown = createMemo(() =>
    putNewFirst(findCompanions(owned() ?? [], query(), petNames()), ({ id }) => firstIds().has(id)),
  );
  const selected = () => shown().find(({ id }) => id === selectedId()) ?? shown()[0];
  const canPlace = followSource(controls.room, (room) => canPlaceCompanion(room, kind));
  const select = (id: number): void => {
    setSelectedId(id);
    markSeen([id]);
  };
  const place = (companion: OwnedCompanion): void => {
    if (canPlace()) controls.companions.carry(companion);
  };
  const pull = (companion: OwnedCompanion): void => {
    select(companion.id);
    place(companion);
  };

  onSettled(() => {
    if (!ownedById()) commands.requestOwned(kind);
  });

  return { canPlace, newIds, owned, place, pull, query, select, selected, setQuery, shown };
};
