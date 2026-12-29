import { createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { CountdownButton, waitForReading } from '../countdown-button/countdown-button.tsx';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { PreferenceControls } from '../preference-controls.ts';

interface ScreenWarningFieldProps {
  readonly controls: PreferenceControls;
}

const QUESTION = `Players can write text in their own windows and decide what each button does. Scammers can make such a window look official.

This turns the warning off in every room, also after you log in again. You can turn it back on here.`;

export const ScreenWarningField = (props: ScreenWarningFieldProps) => {
  const { preferences, warnAboutScreens } = props.controls;
  const [isAsking, setIsAsking] = createSignal(false);
  const isWarning = followSource(preferences, (source) => source.isWarningAboutScreens);
  return (
    <>
      <CheckField
        title="Warn me about windows that players built"
        isChecked={isWarning() && !isAsking()}
        onChange={(isWanted) => (isWanted ? warnAboutScreens(true) : setIsAsking(true))}
      />
      <Show when={isAsking()}>
        <DialogCard title="Turn off window warnings?" text={QUESTION} onClose={() => setIsAsking(false)}>
          {(close) => {
            const secondsLeft = waitForReading();
            return (
              <>
                <LinkButton onPress={close}>Keep warnings on</LinkButton>
                <CountdownButton
                  title="Turn off warnings"
                  secondsLeft={secondsLeft()}
                  onPress={() => {
                    warnAboutScreens(false);
                    close();
                  }}
                />
              </>
            );
          }}
        </DialogCard>
      </Show>
    </>
  );
};
