import { LookButton, type PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { BuildTool } from '../build-tool.ts';
import { DirectionPad } from '../direction-pad/direction-pad.tsx';
import { askCopy, askMove, askRedo, askUndo } from '../generated/messages.ts';
import { PickUpButton } from '../pick-up-button/pick-up-button.tsx';
import { SelectionFields } from '../selection-fields/selection-fields.tsx';
import { ValueFields } from '../value-fields/value-fields.tsx';
import styles from './build-panel.module.css';

interface BuildPanelProps {
  readonly hotel: PluginApi;
  readonly tool: BuildTool;
  readonly isPicking: boolean;
  readonly onPickingChange: (isPicking: boolean) => void;
}

const ChangeCommands = (props: Pick<BuildPanelProps, 'hotel' | 'tool'> & { readonly canChange: boolean }) => {
  const { text } = props.hotel;
  const { isBusy, pickUp, run, selection } = props.tool;
  return (
    <div class={styles['commands']}>
      <LookButton
        look="thick"
        isMainAction
        isDisabled={isBusy() || !selection().canUndo}
        onPress={() => void run(askUndo(), 'undo')}
      >
        {text('undo')}
      </LookButton>
      <LookButton
        look="thick"
        isMainAction
        isDisabled={isBusy() || !selection().canRedo}
        onPress={() => void run(askRedo(), 'redo')}
      >
        {text('redo')}
      </LookButton>
      <PickUpButton title={text('pick_up')} isDisabled={!props.canChange} onPress={() => void pickUp()} />
    </div>
  );
};

export const BuildPanel = (props: BuildPanelProps) => {
  const { state, text } = props.hotel;
  const { isBusy, report, run, selection } = props.tool;
  const canChange = (): boolean => !isBusy() && selection().count > 0;
  const note = (): string => report() || (state.canBuild() ? '' : text('no_rights'));

  return (
    <div class={styles['tool']}>
      <SelectionFields {...props} canChange={canChange()} />
      <div class={styles['pads']}>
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
      <ValueFields run={run} isDisabled={!canChange()} text={text} />
      <ChangeCommands hotel={props.hotel} tool={props.tool} canChange={canChange()} />
      <Show when={note()}>
        <output class={styles['note']}>{note()}</output>
      </Show>
    </div>
  );
};
