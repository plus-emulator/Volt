import { CheckField, type PluginApi, PushButton } from '@volt/plugin-api';
import type { BuildTool } from '../build-tool.ts';
import { askClear, askGrow } from '../generated/messages.ts';
import styles from './selection-fields.module.css';

interface SelectionFieldsProps {
  readonly hotel: PluginApi;
  readonly tool: BuildTool;
  readonly canChange: boolean;
  readonly isPicking: boolean;
  readonly onPickingChange: (isPicking: boolean) => void;
}

export const SelectionFields = (props: SelectionFieldsProps) => {
  const { text } = props.hotel;
  const { run, selection } = props.tool;
  return (
    <>
      <CheckField title={text('picking')} isChecked={props.isPicking} onChange={props.onPickingChange} />
      <div>{text('area_hint')}</div>
      <strong>{text('selected', { count: selection().count, limit: selection().limit })}</strong>
      <div class={styles['buttons']}>
        <PushButton isDisabled={!props.canChange} onPress={() => void run(askGrow({ how: 'Area' }), 'grow')}>
          {text('area')}
        </PushButton>
        <PushButton isDisabled={!props.canChange} onPress={() => void run(askGrow({ how: 'SameKind' }), 'grow')}>
          {text('same_kind')}
        </PushButton>
        <PushButton isDisabled={!props.canChange} onPress={() => void run(askClear())}>
          {text('clear')}
        </PushButton>
      </div>
    </>
  );
};
