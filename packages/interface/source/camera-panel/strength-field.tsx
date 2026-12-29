import { Show } from 'solid-js';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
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
        <LabelledField title={`${props.layer.effect.title}, ${percentage()}%`}>
          <input
            type="range"
            min="0"
            max={PERCENT}
            value={percentage()}
            onInput={(event) => props.onChange(event.currentTarget.valueAsNumber / PERCENT)}
          />
        </LabelledField>
      </Show>
      <PushButton onPress={props.onRemove}>Remove {props.layer.effect.title}</PushButton>
    </>
  );
};
