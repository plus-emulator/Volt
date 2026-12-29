import type { PluginApi } from '@volt/plugin-api';
import type { BuildTool } from '../build-tool.ts';
import { askHeight, askRaise, askRotate, askState } from '../generated/messages.ts';
import { ValueField } from '../value-field/value-field.tsx';

interface ValueFieldsProps {
  readonly run: BuildTool['run'];
  readonly isDisabled: boolean;
  readonly text: PluginApi['text'];
}

const HIGHEST_HEIGHT = 40;
const HIGHEST_STATE = 999;
const HIGHEST_ROTATION = 7;

export const ValueFields = (props: ValueFieldsProps) => {
  const { run, text } = props;
  const set = text('set');
  return (
    <>
      <ValueField
        title={text('height')}
        startValue="0"
        highest={HIGHEST_HEIGHT}
        step="any"
        isDisabled={props.isDisabled}
        commands={[{ title: set, run: (height) => void run(askHeight({ height }), 'change') }]}
      />
      <ValueField
        title={text('step')}
        startValue="0.1"
        highest={HIGHEST_HEIGHT}
        step="any"
        isDisabled={props.isDisabled}
        commands={[
          { title: text('up'), run: (by) => void run(askRaise({ by }), 'change') },
          { title: text('down'), run: (by) => void run(askRaise({ by: -by }), 'change') },
        ]}
      />
      <ValueField
        title={text('state')}
        startValue="1"
        highest={HIGHEST_STATE}
        isDisabled={props.isDisabled}
        commands={[{ title: set, run: (state) => void run(askState({ state }), 'change') }]}
      />
      <ValueField
        title={text('rotation')}
        startValue="2"
        highest={HIGHEST_ROTATION}
        isDisabled={props.isDisabled}
        commands={[{ title: set, run: (rotation) => void run(askRotate({ rotation }), 'change') }]}
      />
    </>
  );
};
