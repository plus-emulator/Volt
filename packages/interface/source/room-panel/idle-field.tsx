import { CheckField } from '../check-field/check-field.tsx';
import { FieldWithError } from '../room-basics/field-with-error.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-page.module.css';

interface IdleFieldProps {
  readonly title: string;
  readonly isOn: boolean;
  readonly seconds: number;
  readonly error: string | undefined;
  readonly isDisabled: boolean;
  readonly onSwitch: (isOn: boolean) => void;
  readonly onType: (seconds: number) => void;
  readonly onLeave: () => void;
}

export const IdleField = (props: IdleFieldProps) => {
  const text = useWindowTexts();
  const isTimeDisabled = () => props.isDisabled || !props.isOn;
  return (
    <div>
      <CheckField title={props.title} isChecked={props.isOn} isDisabled={props.isDisabled} onChange={props.onSwitch} />
      <div class={styles['idle']} data-is-disabled={isTimeDisabled() ? '' : undefined}>
        <FieldWithError error={props.error}>
          <TextField
            type="number"
            label={`${props.title}: ${text('navigator.roomsettings.timeout.seconds')}`}
            hint=""
            text={props.seconds > 0 ? String(props.seconds) : ''}
            isDisabled={isTimeDisabled()}
            onInput={(seconds) => props.onType(Math.trunc(Number(seconds)))}
            onLeave={props.onLeave}
          />
        </FieldWithError>
        {text('navigator.roomsettings.timeout.seconds')}
      </div>
    </div>
  );
};
