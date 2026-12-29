import type { CompanionReference } from '@volt/world';
import { createMemo, createSignal, onSettled } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { followSource } from '../follow-source.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import { putNewFirst } from '../put-new-first.ts';
import { viewNewThings } from '../view-new-things.ts';
import { type CompanionQuery, EVERY_TYPE, findCompanions } from './find-companions.ts';

interface CompanionSources {
  readonly kind: CompanionReference['kind'];
  readonly companions: CompanionControls;
  readonly newThings: NewThingsControls;
}

export const createCompanionChoice = (props: CompanionSources) => {
  const { commands, companions } = props.companions;
  const ownedById = followSource(companions, () => companions.findOwned(props.kind));
  const newIds = viewNewThings(props.newThings, props.kind);
  const [query, setQuery] = createSignal<CompanionQuery>({ text: '', typeId: EVERY_TYPE });
  const [selectedId, select] = createSignal<number>();
  const owned = createMemo(() => ownedById()?.values().toArray());
  const shown = createMemo(() => putNewFirst(findCompanions(owned() ?? [], query()), ({ id }) => newIds().has(id)));
  const selected = () => shown().find(({ id }) => id === selectedId()) ?? shown()[0];

  onSettled(() => {
    if (!ownedById()) commands.requestOwned(props.kind);
  });

  return { newIds, owned, query, select, selected, setQuery, shown };
};
