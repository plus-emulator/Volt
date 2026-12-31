import { createSignal } from 'solid-js';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { number } from './number-fields.tsx';
import { RadioRows } from './option-rows.tsx';
import { section } from './section.tsx';

const MOST_STACKS = 20;
const TITLE = 'wiredfurni.params.remote_selection.filter';

export const randomAmount = (at: number): WiredField => {
  const options = [
    { value: 0, title: 'wiredfurni.params.remote_selection.filter.0' },
    {
      value: 1,
      title: 'wiredfurni.params.remote_selection.filter.1',
      beside: [number(at, 'wiredfurni.params.remote_selection.filter.1', { least: 0, most: MOST_STACKS, width: 48 })],
    },
  ] as const;
  return section(TITLE, [
    (props) => {
      const [mode, setMode] = createSignal(props.form.readNumber(at) === 0 ? 0 : 1);
      const choose = (chosen: number): void => {
        setMode(chosen);
        props.form.writeNumber(at, chosen);
      };
      return <RadioRows form={props.form} options={options} value={mode()} onChange={choose} />;
    },
  ]);
};
