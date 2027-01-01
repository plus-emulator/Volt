import { canPlaceCompanion, type CompanionReference, type OwnedCompanion, type Room } from '@volt/world';
import { createMemo, createSignal, onSettled } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { followSource } from '../follow-source.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import { putNewFirst } from '../put-new-first.ts';
import { viewNewThings } from '../view-new-things.ts';
import { type CompanionQuery, EVERY_RARITY, EVERY_TYPE, findCompanions } from './find-companions.ts';

interface CompanionSources {
  readonly kind: CompanionReference['kind'];
  readonly companions: CompanionControls;
  readonly newThings: NewThingsControls;
  readonly room: Room;
}

export const createCompanionChoice = (props: CompanionSources) => {
  const { commands, companions } = props.companions;
  const ownedById = followSource(companions, () => companions.findOwned(props.kind));
  const { firstIds, markSeen, newIds } = viewNewThings(props.newThings, props.kind);
  const [query, setQuery] = createSignal<CompanionQuery>({
    text: '',
    typeId: EVERY_TYPE,
    rarity: EVERY_RARITY,
    location: 'any',
  });
  const [selectedId, setSelectedId] = createSignal<number>();
  const owned = createMemo(() => ownedById()?.values().toArray());
  const petNames = createMemo(() => (props.kind === 'pet' ? props.companions.loadPetNames() : undefined));
  const shown = createMemo(() =>
    putNewFirst(findCompanions(owned() ?? [], query(), petNames()), ({ id }) => firstIds().has(id)),
  );
  const selected = () => shown().find(({ id }) => id === selectedId()) ?? shown()[0];
  const canPlace = followSource(props.room, (room) => canPlaceCompanion(room, props.kind));
  const select = (id: number): void => {
    setSelectedId(id);
    markSeen([id]);
  };
  const place = (companion: OwnedCompanion): void => {
    if (canPlace()) props.companions.carry(companion);
  };
  const pull = (companion: OwnedCompanion): void => {
    select(companion.id);
    place(companion);
  };

  onSettled(() => {
    if (!ownedById()) commands.requestOwned(props.kind);
  });

  return { canPlace, newIds, owned, place, pull, query, select, selected, setQuery, shown };
};
