import type { FurnitureLabel } from '@volt/world';
import { For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeInView, placeOnHead } from '../following-frame/place-frame.ts';
import type { RoomControls } from '../room-controls.ts';
import { writeHexColor } from '../write-color.ts';
import styles from './furniture-labels.module.css';
import { LabelEditor } from './label-editor.tsx';

export const FurnitureLabels = (props: Pick<RoomControls, 'selection' | 'view' | 'wired' | 'wiredRoom'>) => {
  const { snapshot } = props.wiredRoom;
  const labels = followSource(snapshot.labels, ({ byFurnitureId }) => byFurnitureId);
  const canChange = followSource(props.wired.wired, (wired) => wired.canChange);
  const isSelected = ({ furnitureId }: FurnitureLabel): boolean => {
    const furniture = props.selection.furniture();
    return furniture?.kind === 'floor' && furniture.id === furnitureId;
  };
  const isPointedAt = ({ furnitureId }: FurnitureLabel): boolean => {
    const holder = props.selection.pointed();
    return holder?.kind === 'floor' && holder.id === furnitureId;
  };
  const isBeingEdited = (label: FurnitureLabel): boolean => canChange() && isSelected(label);
  const shown = () =>
    [...labels().values()].filter((label) => label.isAlwaysOpen || isSelected(label) || isPointedAt(label));

  return (
    <For each={shown()} keyed={({ furnitureId }) => furnitureId}>
      {(label) => (
        <Show when={label().text !== '' || isBeingEdited(label())}>
          <FollowingFrame
            place={isBeingEdited(label()) ? placeInView : placeOnHead}
            follow={(onMove) => props.view.followHolder({ kind: 'floor', id: label().furnitureId }, onMove)}
          >
            <div class={styles['label']} style={{ '--label-color': writeHexColor(label().color) }}>
              <Show when={isBeingEdited(label())} fallback={<p class={styles['text']}>{label().text}</p>}>
                <LabelEditor label={label()} controls={props.wiredRoom.labels} />
              </Show>
            </div>
          </FollowingFrame>
        </Show>
      )}
    </For>
  );
};
