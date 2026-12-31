import { untrack } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import styles from './slider-field.module.css';
import { SliderSteps } from './slider-steps.tsx';

interface SliderFieldProps {
  readonly title: string;
  readonly value: number;
  readonly least?: number;
  readonly most: number;
  readonly look?: 'dimmer';
  readonly isSettledOnRelease?: boolean;
  readonly onChange: (value: number) => void;
}

export const SliderField = (props: SliderFieldProps) => {
  if (untrack(() => props.look === 'dimmer')) loadPanelArt('furniture');
  return (
    <div class={styles['field']} data-look={props.look}>
      <span class={styles['title']}>{props.title}</span>
      <SliderSteps
        title={props.title}
        value={props.value}
        least={props.least ?? 0}
        most={props.most}
        look={props.look}
        isSettledOnRelease={props.isSettledOnRelease}
        onChange={props.onChange}
      />
    </div>
  );
};
