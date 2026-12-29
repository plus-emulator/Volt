import { type PluginApi, PushButton } from '@volt/plugin-api';
import type { BuildTool } from '../build-tool.ts';
import { DirectionPad } from '../direction-pad/direction-pad.tsx';
import { askCopy, askMove, askRedo, askUndo } from '../generated/messages.ts';
import { SelectionFields } from '../selection-fields/selection-fields.tsx';
import { ValueFields } from '../value-fields/value-fields.tsx';
import styles from './build-panel.module.css';

interface BuildPanelProps {
  readonly hotel: PluginApi;
  readonly tool: BuildTool;
  readonly isPicking: boolean;
  readonly onPickingChange: (isPicking: boolean) => void;
}

export const BuildPanel = (props: BuildPanelProps) => {
  const { state, text } = props.hotel;
  const { isBusy, pickUp, report, run, selection } = props.tool;
  const canChange = (): boolean => !isBusy() && selection().count > 0;

  return (
    <div class={styles['tool']}>
      <SelectionFields {...props} canChange={canChange()} />
      <output>{report() || (state.canBuild() ? '' : text('no_rights'))}</output>
      <div class={styles['row']}>
        <DirectionPad
          title={text('move')}
          isDisabled={!canChange()}
          text={text}
          onChoose={(direction) => void run(askMove({ direction }), 'move')}
        />
        <DirectionPad
          title={text('copy')}
          isDisabled={!canChange()}
          text={text}
          onChoose={(direction) => void run(askCopy({ direction }), 'copy')}
        />
      </div>
      <div class={styles['row']}>
        <PushButton isDisabled={isBusy() || !selection().canUndo} onPress={() => void run(askUndo(), 'undo')}>
          {text('undo')}
        </PushButton>
        <PushButton isDisabled={isBusy() || !selection().canRedo} onPress={() => void run(askRedo(), 'redo')}>
          {text('redo')}
        </PushButton>
        <PushButton isDisabled={!canChange()} onPress={() => void pickUp()}>
          {text('pick_up')}
        </PushButton>
      </div>
      <ValueFields run={run} isDisabled={!canChange()} text={text} />
    </div>
  );
};
