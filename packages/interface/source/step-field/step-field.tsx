import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { SelectFieldProps } from '../select-field/select-field.tsx';
import styles from './step-field.module.css';

export const StepField = <Value extends string | number>(props: SelectFieldProps<Value>) => {
  const position = () => props.options.findIndex(({ value }) => value === props.value);
  const step = (distance: number): void => {
    const option = props.options.at((position() + distance) % props.options.length);
    if (option) props.onChange(option.value);
  };
  return (
    <fieldset class={styles['field']} disabled={props.isDisabled}>
      <legend class={styles['title']}>{props.title}</legend>
      <div class={styles['steps']}>
        <PushButton label="Previous" onPress={() => step(position() < 0 ? 0 : -1)}>
          <ArtIcon name="arrow-left" title="←" />
        </PushButton>
        <output class={styles['choice']}>{props.options[position()]?.title ?? 'Choose one'}</output>
        <PushButton label="Next" onPress={() => step(1)}>
          <ArtIcon name="arrow-right" title="→" />
        </PushButton>
      </div>
    </fieldset>
  );
};
