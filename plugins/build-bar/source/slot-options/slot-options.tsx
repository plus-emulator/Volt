import { type FurniturePainter, IconCell, PaintedImage, type PluginApi, PushButton } from '@volt/plugin-api';
import { createMemo, For, Loading, Show } from 'solid-js';
import type { SlotView } from '../generated/messages.ts';
import styles from './slot-options.module.css';

interface SlotOptionsProps {
  readonly hotel: PluginApi;
  readonly slot: SlotView;
  readonly onChange: (slot: SlotView) => void;
  readonly onReplace: () => void;
  readonly onRemove: () => void;
  readonly onClose: () => void;
}

interface PosesProps extends Pick<SlotOptionsProps, 'onChange' | 'slot'> {
  readonly painter: FurniturePainter;
  readonly text: PluginApi['text'];
}

const Poses = (props: PosesProps) => {
  const rotation = createMemo((): number => {
    const { rotations } = props.painter;
    return rotations.includes(props.slot.direction) ? props.slot.direction : (rotations[0] ?? 0);
  });
  const turn = (): void => {
    const { rotations } = props.painter;
    const direction = rotations[(rotations.indexOf(rotation()) + 1) % rotations.length];
    if (direction !== undefined) props.onChange({ ...props.slot, direction });
  };
  return (
    <>
      <div class={styles['pose']}>
        <div class={styles['picture']}>
          <PaintedImage image={props.painter.paint(rotation(), String(props.slot.state))} />
        </div>
        <Show when={!props.slot.wall && props.painter.rotations.length > 1}>
          <PushButton onPress={turn}>{props.text('turn')}</PushButton>
        </Show>
      </div>
      <Show when={!props.slot.wall && props.painter.states.length > 1}>
        <div class={styles['states']}>
          <For each={props.painter.states}>
            {(state, position) => (
              <IconCell
                title={props.text('state', { number: position() + 1 })}
                label={props.text('state', { number: position() + 1 })}
                isSelected={state === props.slot.state}
                onSelect={() => props.onChange({ ...props.slot, state })}
              >
                <PaintedImage image={props.painter.paint(rotation(), String(state))} />
              </IconCell>
            )}
          </For>
        </div>
      </Show>
    </>
  );
};

export const SlotOptions = (props: SlotOptionsProps) => {
  const { loadFurniturePainter, text } = props.hotel;
  const typeId = createMemo(() => props.slot.typeId);
  const isWall = createMemo(() => props.slot.wall);
  const variant = createMemo(() => props.slot.param);
  const painter = createMemo(() =>
    loadFurniturePainter({ kind: isWall() ? 'wall' : 'floor', typeId: typeId(), state: variant() }),
  );
  return (
    <>
      <div class={styles['options']}>
        <Loading>
          <Show when={painter()}>
            {(shown) => <Poses painter={shown()} slot={props.slot} text={text} onChange={props.onChange} />}
          </Show>
        </Loading>
      </div>
      <div class={styles['commands']}>
        <PushButton onPress={props.onReplace}>{text('change')}</PushButton>
        <PushButton onPress={props.onRemove}>{text('remove')}</PushButton>
        <PushButton onPress={props.onClose}>{text('close')}</PushButton>
      </div>
    </>
  );
};
