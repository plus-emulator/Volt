import type { QuietPlace } from '@volt/world';
import { createSignal } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './invitation-window.module.css';

interface QuietChoiceProps {
  readonly onChoose: (place: QuietPlace | undefined) => void;
}

export const QuietChoice = (props: QuietChoiceProps) => {
  const readText = useWindowTexts();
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
        title={readText('groups.invitation.suppress.session')}
        isChecked={isQuiet()}
        onChange={(isChecked) => choose(isChecked, place())}
      />
      <SelectField
        title={readText('groups.invitation.suppress.session')}
        isTitleHidden
        isDisabled={!isQuiet()}
        options={[
          { value: 'room', title: readText('groups.invitation.suppress.scope.room') },
          { value: 'everywhere', title: readText('groups.invitation.suppress.scope.all') },
        ]}
        value={place()}
        onChange={(chosen) => choose(true, chosen)}
      />
    </div>
  );
};
