import { createEffect, createSignal } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { note } from './note.tsx';
import { row, section } from './section.tsx';

const NO_AREA = [0, 0, 0, 0];

const chooseArea: WiredField = (props) => {
  const [isChoosing, setIsChoosing] = createSignal(false);
  createEffect(
    () => props.form.settings().numbers,
    ([x = 0, y = 0, width = 0, length = 0]) => {
      props.form.picking.showArea(width > 0 && length > 0 ? { x, y, width, length } : undefined);
      return () => props.form.picking.showArea(undefined);
    },
  );
  createEffect(isChoosing, (isActive) => {
    if (!isActive) return undefined;
    return props.form.picking.pickArea(({ length, width, x, y }) => {
      props.form.change({ numbers: [x, y, width, length] });
      setIsChoosing(false);
    }, 'drag');
  });
  return (
    <PushButton isPressed={isChoosing()} onPress={() => setIsChoosing(!isChoosing())}>
      {props.form.text('wiredfurni.params.area_selection.select')}
    </PushButton>
  );
};

const clearArea: WiredField = (props) => (
  <PushButton onPress={() => props.form.change({ numbers: NO_AREA })}>
    {props.form.text('wiredfurni.params.area_selection.clear')}
  </PushButton>
);

export const area: WiredField = section('wiredfurni.params.area_selection', [
  note('wiredfurni.params.area_selection.info'),
  row(chooseArea, clearArea),
]);
