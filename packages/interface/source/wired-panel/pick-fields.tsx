import { type PickList, readPick } from '@volt/world';
import { createEffect, createMemo, createSignal, For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { HighlightColor } from '../room-picking.ts';
import type { WiredDescription } from '../wired-boxes/wired-description.ts';
import type { WiredForm } from './wired-form.ts';
import styles from './wired-panel.module.css';

interface PickFieldsProps {
  readonly form: WiredForm;
  readonly description: WiredDescription;
  readonly canChange: boolean;
}

interface ListedPicks {
  readonly list: PickList;
  readonly source: number;
  readonly title: string;
  readonly color: HighlightColor;
}

const PICK_LISTS: readonly ListedPicks[] = [
  { list: 'picks', source: 100, title: 'Chosen furniture', color: 'green' },
  { list: 'secondPicks', source: 101, title: 'Second chosen furniture', color: 'blue' },
];

const NO_PICKS: readonly number[] = [];

export const PickFields = (props: PickFieldsProps) => {
  const [wantedList, setWantedList] = createSignal<PickList | 'none'>();
  const usedLists = createMemo(() => {
    const hasPicks = props.description.hasPicks?.(props.form.settings().numbers) ?? false;
    return PICK_LISTS.filter(
      ({ list, source }) => props.form.showsFurnitureSource(source) || (hasPicks && list === 'picks'),
    );
  });
  const activeList = createMemo((): PickList | undefined => {
    if (!props.canChange || wantedList() === 'none') return undefined;
    return (usedLists().find(({ list }) => list === wantedList()) ?? usedLists()[0])?.list;
  });
  createEffect(
    activeList,
    (list) => list && props.form.picking.pickFurniture((picked) => props.form.togglePick(list, picked)),
  );
  for (const { color, list } of PICK_LISTS) {
    const shownPicks = createMemo(() =>
      usedLists().some((used) => used.list === list) ? props.form.settings()[list] : NO_PICKS,
    );
    createEffect(shownPicks, (picks) => props.form.picking.highlight(picks.map(readPick), color));
  }
  return (
    <For each={usedLists()}>
      {({ list, title }) => (
        <div class={styles['picks']} data-list={list}>
          <span class={styles['count']}>
            {title} [{props.form.settings()[list].length}/{props.form.box.mostPicks}]
          </span>
          <PushButton
            isPressed={activeList() === list}
            onPress={() => setWantedList(activeList() === list ? 'none' : list)}
          >
            {activeList() === list ? 'Click furniture' : 'Choose'}
          </PushButton>
          <PushButton
            isDisabled={props.form.settings()[list].length === 0}
            onPress={() => props.form.change({ [list]: [] })}
          >
            Clear
          </PushButton>
        </div>
      )}
    </For>
  );
};
