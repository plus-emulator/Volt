import type { PluginApi } from '@volt/plugin-api';
import type { BuildTool } from '../build-tool.ts';
import { askHeight, askRaise, askRotate, askState } from '../generated/messages.ts';
import { ValueField } from '../value-field/value-field.tsx';
import styles from './value-fields.module.css';

interface ValueFieldsProps {
  readonly run: BuildTool['run'];
  readonly isDisabled: boolean;
  readonly text: PluginApi['text'];
}

const HIGHEST_HEIGHT = 40;
const HIGHEST_STATE = 999;
const HIGHEST_ROTATION = 7;

export const ValueFields = (props: ValueFieldsProps) => (
  <div class={styles['values']}>
    <ValueField
      title={props.text('height')}
      startValue="0"
      highest={HIGHEST_HEIGHT}
      step="any"
      isDisabled={props.isDisabled}
      commands={[{ title: props.text('set'), run: (height) => void props.run(askHeight({ height }), 'change') }]}
    />
    <ValueField
      title={props.text('step')}
      startValue="0.1"
      highest={HIGHEST_HEIGHT}
      step="any"
      isDisabled={props.isDisabled}
      commands={[
        { title: props.text('up'), arrowDegrees: 0, run: (by) => void props.run(askRaise({ by }), 'change') },
        { title: props.text('down'), arrowDegrees: 180, run: (by) => void props.run(askRaise({ by: -by }), 'change') },
      ]}
    />
    <ValueField
      title={props.text('state')}
      startValue="1"
      highest={HIGHEST_STATE}
      isDisabled={props.isDisabled}
      commands={[{ title: props.text('set'), run: (state) => void props.run(askState({ state }), 'change') }]}
    />
    <ValueField
      title={props.text('rotation')}
      startValue="2"
      highest={HIGHEST_ROTATION}
      isDisabled={props.isDisabled}
      commands={[{ title: props.text('set'), run: (rotation) => void props.run(askRotate({ rotation }), 'change') }]}
    />
  </div>
);
