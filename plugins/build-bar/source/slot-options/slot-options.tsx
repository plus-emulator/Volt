import { type FurniturePainter, PaintedImage, type PluginApi } from '@volt/plugin-api';
import { createMemo, For, Loading, Show } from 'solid-js';
import { BarButton } from '../bar-button/bar-button.tsx';
import type { SlotView } from '../generated/messages.ts';
import styles from './slot-options.module.css';

interface SlotOptionsProps {
  readonly hotel: PluginApi;
  readonly slot: SlotView;
  readonly onChange: (slot: SlotView) => void;
  readonly onReplace: () => void;
  readonly onRemove: () => void;
}

interface PoseProps extends Pick<SlotOptionsProps, 'onChange' | 'slot'> {
  readonly painter: FurniturePainter;
  readonly rotation: number;
  readonly text: PluginApi['text'];
}

const Preview = (props: PoseProps) => {
  const canTurn = (): boolean => !props.slot.wall && props.painter.rotations.length > 1;
  const turn = (distance: number): void => {
    const { rotations } = props.painter;
    const direction = rotations.at((rotations.indexOf(props.rotation) + distance) % rotations.length);
    if (direction !== undefined) props.onChange({ ...props.slot, direction });
  };
  return (
    <div class={styles['preview']}>
      <Show when={canTurn()}>
        <BarButton label={props.text('turn.left')} mark="left" onPress={() => turn(-1)} />
      </Show>
      <div class={styles['picture']}>
        <PaintedImage image={props.painter.paint(props.rotation, String(props.slot.state))} />
      </div>
      <Show when={canTurn()}>
        <BarButton label={props.text('turn.right')} mark="right" onPress={() => turn(1)} />
      </Show>
    </div>
  );
};

const StateChoice = (props: PoseProps) => (
  <>
    <div class={styles['label']}>{props.text('state')}</div>
    <div class={styles['states']}>
      <For each={props.painter.states}>
        {(state, position) => (
          <button
            class={styles['state']}
            type="button"
            aria-label={`${props.text('state')} ${position() + 1}`}
            aria-pressed={state === props.slot.state ? 'true' : 'false'}
            onClick={() => props.onChange({ ...props.slot, state })}
          >
            <span class={styles['thumbnail']}>
              <PaintedImage image={props.painter.paint(props.rotation, String(state))} />
            </span>
            <span class={styles['number']}>{position() + 1}</span>
          </button>
        )}
      </For>
    </div>
  </>
);

const Pose = (props: Omit<PoseProps, 'rotation'>) => {
  const rotation = createMemo((): number => {
    const { rotations } = props.painter;
    return rotations.includes(props.slot.direction) ? props.slot.direction : (rotations[0] ?? 0);
  });
  return (
    <>
      <Preview {...props} rotation={rotation()} />
      <Show when={!props.slot.wall && props.painter.states.length > 1}>
        <StateChoice {...props} rotation={rotation()} />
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
      <Loading fallback={<div class={styles['preview']} />}>
        <Show when={painter()} fallback={<div class={styles['preview']} />}>
          {(shown) => <Pose painter={shown()} slot={props.slot} text={text} onChange={props.onChange} />}
        </Show>
      </Loading>
      <div class={styles['commands']}>
        <button class={styles['command']} type="button" onClick={() => props.onReplace()}>
          {text('change')}
        </button>
        <button class={styles['command']} type="button" onClick={() => props.onRemove()}>
          {text('remove')}
        </button>
      </div>
    </>
  );
};
