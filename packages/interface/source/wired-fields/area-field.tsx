import { createEffect, createSignal } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { group, number } from './plain-fields.tsx';

const AREA_EDGE = 64;

const chooseArea: WiredField = (props) => {
  const { form } = props;
  const [isChoosing, setIsChoosing] = createSignal(false);
  createEffect(isChoosing, (isActive) => {
    if (!isActive) return undefined;
    return form.picking.pickArea(({ length, width, x, y }) => {
      form.change({ numbers: [x, y, width, length] });
      setIsChoosing(false);
    }, 'drag');
  });
  return (
    <PushButton isPressed={isChoosing()} onPress={() => setIsChoosing(!isChoosing())}>
      {isChoosing() ? 'Drag over the floor' : 'Choose in the room'}
    </PushButton>
  );
};

export const area: WiredField = group('Area', [
  chooseArea,
  number(0, 'First tile towards ↘', { least: 0, most: AREA_EDGE }),
  number(1, 'First tile towards ↙', { least: 0, most: AREA_EDGE }),
  number(2, 'Tiles towards ↘', { least: 0, most: AREA_EDGE }),
  number(3, 'Tiles towards ↙', { least: 0, most: AREA_EDGE }),
]);
