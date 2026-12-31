import type { QuietPlace } from '@volt/world';
import { createSignal } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import type { TextReader } from '../window-texts.tsx';
import styles from './invitation-window.module.css';

interface QuietChoiceProps {
  readonly word: TextReader;
  readonly onChoose: (place: QuietPlace | undefined) => void;
}

export const QuietChoice = (props: QuietChoiceProps) => {
  const [isQuiet, setIsQuiet] = createSignal(false);
  const [place, setPlace] = createSignal<QuietPlace>('room');
  const choose = (isWanted: boolean, wantedPlace: QuietPlace): void => {
    setIsQuiet(isWanted);
    setPlace(wantedPlace);
    props.onChoose(isWanted ? wantedPlace : undefined);
  };
  return (
    <div class={styles['quiet']}>
      <CheckField
        title={props.word('groups.invitation.suppress.session')}
        isChecked={isQuiet()}
        onChange={(isChecked) => choose(isChecked, place())}
      />
      <SelectField
        title={props.word('groups.invitation.suppress.session')}
        isTitleHidden
        isDisabled={!isQuiet()}
        options={[
          { value: 'room', title: props.word('groups.invitation.suppress.scope.room') },
          { value: 'everywhere', title: props.word('groups.invitation.suppress.scope.all') },
        ]}
        value={place()}
        onChange={(chosen) => choose(true, chosen)}
      />
    </div>
  );
};
