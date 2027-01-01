import { type PickList, readPick } from '@volt/world';
import { createEffect, createMemo, Show } from 'solid-js';
import type { WiredDescription } from '../wired-boxes/wired-description.ts';
import noteStyles from '../wired-fields/note.module.css';
import { Section } from '../wired-fields/section.tsx';
import type { WiredForm } from './wired-form.ts';

interface PickSectionProps {
  readonly form: WiredForm;
  readonly description: WiredDescription;
  readonly canChange: boolean;
  readonly isPastingInto: boolean;
}

export const FIRST_PICKS = 100;
export const SECOND_PICKS = 101;

const PICK_LISTS: readonly { readonly list: PickList; readonly source: number }[] = [
  { list: 'picks', source: FIRST_PICKS },
  { list: 'secondPicks', source: SECOND_PICKS },
];

const NO_PICKS: readonly number[] = [];

export const PickSection = (props: PickSectionProps) => {
  const hasOwnPicks = () => props.description.hasPicks?.(props.form.settings().numbers) ?? false;
  const isUsed = (list: PickList, source: number): boolean =>
    props.form.usesFurnitureSource(source) || (list === 'picks' && hasOwnPicks());
  const activeList = createMemo((): PickList | undefined => {
    if (!props.canChange) return undefined;
    const usedLists = PICK_LISTS.filter(({ list, source }) => isUsed(list, source));
    return (usedLists.find(({ list }) => list === props.form.pickList()) ?? usedLists[0])?.list;
  });
  createEffect(
    () => (props.isPastingInto ? undefined : activeList()),
    (list) => list && props.form.picking.pickFurniture((picked) => props.form.togglePick(list, picked)),
  );
  const hasTwoLists = () =>
    PICK_LISTS.every(({ source }) => props.form.box.furnitureChoices.some((choices) => choices.includes(source)));
  createEffect(
    () => props.form.box.furnitureId,
    (id) => props.form.picking.highlight([{ kind: 'floor', id }], 'opened'),
  );
  for (const { list, source } of PICK_LISTS) {
    const shownPicks = createMemo(() => (isUsed(list, source) ? props.form.settings()[list] : NO_PICKS));
    const look = () => (hasTwoLists() ? (`${source === FIRST_PICKS ? 'first' : 'second'}Picks` as const) : 'picked');
    createEffect(shownPicks, (picks) => props.form.picking.highlight(picks.map(readPick), look()));
  }
  const caption = () =>
    props.form.text('wiredfurni.pickfurnis.caption', {
      count: props.form.settings()[activeList() ?? 'picks'].length,
      limit: props.form.box.mostPicks,
    });
  const canPick = () =>
    props.form.box.furnitureChoices.some((choices) => choices.includes(FIRST_PICKS)) || hasOwnPicks();
  return (
    <Show when={canPick() && !props.description.hasPicksInSources}>
      <Section title={caption()}>
        <p class={noteStyles['note']}>{props.form.text('wiredfurni.pickfurnis.desc')}</p>
      </Section>
    </Show>
  );
};
