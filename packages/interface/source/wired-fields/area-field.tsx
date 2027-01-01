import { untrack } from 'solid-js';
import { createAreaChoice } from '../create-area-choice.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { note } from './note.tsx';
import { row, section } from './section.tsx';

const areaButtons: WiredField = (props) => {
  const choice = createAreaChoice({
    picking: untrack(() => props.form.controls.picking),
    tone: 'brighten',
    area: () => {
      const [x = 0, y = 0, width = 0, length = 0] = props.form.settings().numbers;
      return { x, y, width, length };
    },
    canChoose: () => true,
    onChoose: ({ length, width, x, y }) => props.form.change({ numbers: [x, y, width, length] }),
  });
  return (
    <>
      <PushButton isDisabled={choice.isChoosing()} onPress={choice.start}>
        {props.form.text('wiredfurni.params.area_selection.select')}
      </PushButton>
      <PushButton onPress={choice.clear}>{props.form.text('wiredfurni.params.area_selection.clear')}</PushButton>
    </>
  );
};

export const area: WiredField = section('wiredfurni.params.area_selection', [
  note('wiredfurni.params.area_selection.info'),
  row(areaButtons),
]);
