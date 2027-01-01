import { CheckField, LookButton, type PluginApi } from '@volt/plugin-api';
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
  const count = (): number => selection().count;
  return (
    <div class={styles['selection']}>
      <CheckField title={text('picking')} isChecked={props.isPicking} onChange={props.onPickingChange} />
      <div class={styles['note']}>{text('area_hint')}</div>
      <strong>{text(count() === 1 ? 'selected.one' : 'selected', { count: count(), limit: selection().limit })}</strong>
      <div class={styles['commands']}>
        <LookButton
          look="thick"
          isMainAction
          isDisabled={!props.canChange}
          onPress={() => void run(askGrow({ how: 'Area' }), 'grow')}
        >
          {text('area')}
        </LookButton>
        <LookButton
          look="thick"
          isMainAction
          isDisabled={!props.canChange}
          onPress={() => void run(askGrow({ how: 'SameKind' }), 'grow')}
        >
          {text('same_kind')}
        </LookButton>
        <LookButton look="thick" isMainAction isDisabled={!props.canChange} onPress={() => void run(askClear())}>
          {text('clear')}
        </LookButton>
      </div>
    </div>
  );
};
