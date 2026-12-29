import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { SliderField } from '../slider-field/slider-field.tsx';
import { isFrame, type PhotoLayer } from './develop-photo.ts';

interface StrengthFieldProps {
  readonly layer: PhotoLayer;
  readonly onChange: (strength: number) => void;
  readonly onRemove: () => void;
}

const PERCENT = 100;

export const StrengthField = (props: StrengthFieldProps) => {
  const percentage = () => Math.round(props.layer.strength * PERCENT);
  return (
    <>
      <Show when={!isFrame(props.layer.effect)}>
        <SliderField
          title={`${props.layer.effect.title}, in percent`}
          value={percentage()}
          most={PERCENT}
          step={10}
          exactStep={1}
          onChange={(percent) => props.onChange(percent / PERCENT)}
        />
      </Show>
      <PushButton onPress={props.onRemove}>Remove {props.layer.effect.title}</PushButton>
    </>
  );
};
