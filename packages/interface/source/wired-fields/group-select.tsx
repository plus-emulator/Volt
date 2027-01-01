import { onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { WiredSelect } from '../wired-select/wired-select.tsx';

export const groupSelect: WiredField = (props) => {
  const own = followSource(props.form.controls.groups.groups, (groups) => groups.own);
  const options = () => (own() ?? []).map(({ id, name }) => ({ value: `${id}`, title: name }));
  onSettled(() => props.form.controls.groups.commands.requestOwn());
  return (
    <WiredSelect
      title={props.form.text('wiredfurni.tooltip.group')}
      options={options()}
      value={props.form.readPart(0)}
      onChange={(id) => props.form.writePart(0, id)}
    />
  );
};
