import type { FurnitureLabel } from '@volt/world';
import { createEffect, createSignal, For, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeOnHead } from '../following-frame/place-frame.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LabelBubble } from './label-bubble.tsx';
import { LabelStyleWindow } from './label-style-window.tsx';

interface FurnitureLabelsProps {
  readonly controls: Pick<HotelControls, 'room' | 'selection' | 'view' | 'wired' | 'wiredRoom'>;
}

const followOpenLabels = ({ pressed }: HotelControls['selection']) => {
  const [openIds, setOpenIds] = createSignal<ReadonlySet<number>>(new Set());
  const pressedBefore = untrack(pressed);
  createEffect(pressed, (holder) => {
    if (holder?.kind !== 'floor' || holder === pressedBefore) return;
    setOpenIds((ids) => ids.symmetricDifference(new Set([holder.id])));
  });
  return openIds;
};

export const FurnitureLabels = (props: FurnitureLabelsProps) => {
  const { labels: commands, labelWindow, snapshot } = props.controls.wiredRoom;
  const labels = followSource(snapshot.labels, ({ byFurnitureId }) => byFurnitureId);
  const canChange = followSource(props.controls.wired.wired, (wired) => wired.canChange);
  const openIds = followOpenLabels(props.controls.selection);
  const isOpen = ({ furnitureId, isAlwaysOpen }: FurnitureLabel): boolean => isAlwaysOpen || openIds().has(furnitureId);
  const isPointedAt = ({ furnitureId }: FurnitureLabel): boolean => {
    const holder = props.controls.selection.pointed();
    return holder?.kind === 'floor' && holder.id === furnitureId;
  };
  const write = (furnitureId: number, text: string): void => {
    if (props.controls.room.visit.phase === 'inside') commands.write(furnitureId, text);
  };
  const shown = () => [...labels().values()].filter((label) => isOpen(label) || isPointedAt(label));
  const styled = () =>
    [...labels().values()].filter(({ furnitureId }) => canChange() && furnitureId === labelWindow.styledId());
  return (
    <>
      <For each={shown()} keyed={({ furnitureId }) => furnitureId}>
        {(label) => (
          <FollowingFrame
            place={placeOnHead}
            follow={(onMove) => props.controls.view.followHolder({ kind: 'floor', id: label().furnitureId }, onMove)}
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
            onSave={(style) => commands.style(label().furnitureId, style)}
            onClose={labelWindow.close}
          />
        )}
      </For>
    </>
  );
};
