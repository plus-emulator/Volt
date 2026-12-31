import type { FurnitureLabel } from '@volt/world';
import { createEffect, createSignal, For, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import type { RoomControls } from '../room-controls.ts';
import { LabelBubble } from './label-bubble.tsx';
import { LabelStyleWindow } from './label-style-window.tsx';

type LabelSources = Pick<RoomControls, 'room' | 'selection' | 'view' | 'wired' | 'wiredRoom'>;

const followOpenLabels = ({ pressed }: LabelSources['selection']) => {
  const [openIds, setOpenIds] = createSignal<ReadonlySet<number>>(new Set());
  const pressedBefore = untrack(pressed);
  createEffect(pressed, (holder) => {
    if (holder?.kind !== 'floor' || holder === pressedBefore) return;
    setOpenIds((ids) => ids.symmetricDifference(new Set([holder.id])));
  });
  return openIds;
};

export const FurnitureLabels = (props: LabelSources) => {
  const { labels: controls, snapshot } = props.wiredRoom;
  const labels = followSource(snapshot.labels, ({ byFurnitureId }) => byFurnitureId);
  const canChange = followSource(props.wired.wired, (wired) => wired.canChange);
  const openIds = followOpenLabels(props.selection);
  const isOpen = ({ furnitureId, isAlwaysOpen }: FurnitureLabel): boolean => isAlwaysOpen || openIds().has(furnitureId);
  const isPointedAt = ({ furnitureId }: FurnitureLabel): boolean => {
    const holder = props.selection.pointed();
    return holder?.kind === 'floor' && holder.id === furnitureId;
  };
  const write = (furnitureId: number, text: string): void => {
    if (props.room.visit.phase === 'inside') controls.write(furnitureId, text);
  };
  const shown = () => [...labels().values()].filter((label) => isOpen(label) || isPointedAt(label));
  const styled = () =>
    [...labels().values()].filter(({ furnitureId }) => canChange() && furnitureId === controls.styledId());
  return (
    <>
      <For each={shown()} keyed={({ furnitureId }) => furnitureId}>
        {(label) => (
          <FollowingFrame
            place={placeOnHead}
            follow={(onMove) => props.view.followHolder({ kind: 'floor', id: label().furnitureId }, onMove)}
          >
            <LabelBubble
              label={label()}
              isOpen={isOpen(label())}
              canWrite={canChange() && isOpen(label())}
              onWrite={write}
            />
          </FollowingFrame>
        )}
      </For>
      <For each={styled()} keyed={({ furnitureId }) => furnitureId}>
        {(label) => (
          <LabelStyleWindow
            label={label()}
            onSave={(style) => controls.style(label().furnitureId, style)}
            onClose={controls.closeStyle}
          />
        )}
      </For>
    </>
  );
};
