import textStyles from '../text-field/text-field.module.css';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './link-panel.module.css';

interface NetworkNameProps {
  readonly title: string;
  readonly buttonTitle: string;
  readonly name: string;
  readonly onInput: (name: string) => void;
  readonly onSave: () => void;
}

const LONGEST_NAME = 255;

export const NetworkName = (props: NetworkNameProps) => (
  <form
    class={styles['name']}
    onSubmit={(event) => {
      event.preventDefault();
      props.onSave();
    }}
  >
    <span>{props.title}</span>
    <input
      class={textStyles['field']}
      type="text"
      aria-label={props.title}
      autocomplete="off"
      maxlength={LONGEST_NAME}
      value={props.name}
      onInput={(event) => props.onInput(event.currentTarget.value)}
    />
    <PushButton onPress={props.onSave}>{props.buttonTitle}</PushButton>
  </form>
);
