import { Portal } from '@solidjs/web';
import { FURNITURE_HOLDER, type HolderReference, readPick, type WiredVariable } from '@volt/world';
import { createEffect, createMemo, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { hasSameItems } from '../has-same-items.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import styles from './marked-holders.module.css';
import { describeValue } from './read-variable.ts';
import { repeatRequest } from './repeat-request.ts';

interface MarkedHoldersProps {
  readonly controls: WiredMenuControls;
  readonly variable: WiredVariable;
  readonly onStop: () => void;
}

interface MarkedHolder {
  readonly holder: HolderReference;
  readonly objectId: number;
  readonly value: number;
}

const MOST_HOLDERS = 1000;
const MOST_VALUES = 400;

export const MarkedHolders = (props: MarkedHoldersProps) => {
  const text = useWiredTexts();
  const { commands, menu, picking, room, showNotice, view } = props.controls;
  const variable = createMemo(() => props.variable);
  const holders = followSource(menu, ({ content }) => content.holders);
  const isTooMany = createMemo(() => {
    const listed = holders();
    const limit = variable().hasValue ? MOST_VALUES : MOST_HOLDERS;
    return listed?.variableId === variable().id && listed.values.size > limit;
  });
  const readHolder = (objectId: number): HolderReference =>
    variable().holder === FURNITURE_HOLDER ? readPick(objectId) : { kind: 'avatar', id: objectId };
  const isPet = ({ id, kind }: HolderReference): boolean => kind === 'avatar' && room.avatars.get(id)?.kind === 'pet';
  const marked = createMemo((): readonly MarkedHolder[] => {
    const listed = holders();
    if (listed?.variableId !== variable().id || isTooMany()) return [];
    return [...listed.values].map(([objectId, value]) => ({
      holder: readHolder(objectId),
      objectId,
      value,
    }));
  });
  repeatRequest(() => variable().id, commands.requestHolders);
  const markedIds = createMemo(() => marked().map(({ objectId }) => objectId), { equals: hasSameItems });
  createEffect(isTooMany, (hasTooMany) => {
    if (!hasTooMany) return;
    showNotice(text('wiredmenu.variable_overview.highlight.error.too_many'));
    props.onStop();
  });
  createEffect(
    () => markedIds().map(readHolder),
    (wanted) => picking.highlight(wanted, 'marked'),
  );
  return (
    <Show when={variable().hasValue}>
      <Portal>
        <For each={marked()} keyed={({ objectId }) => objectId}>
          {(mark) => (
            <FollowingFrame place={placeOnHead} follow={(onMove) => view.followHolder(mark().holder, onMove)}>
              <span class={styles['value']} data-holder={isPet(mark().holder) ? 'pet' : mark().holder.kind}>
                {describeValue(variable(), mark().value)}
              </span>
            </FollowingFrame>
          )}
        </For>
      </Portal>
    </Show>
  );
};
