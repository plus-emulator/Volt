import { createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { waitForReading } from '../wait-for-reading.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface ScreenWarningFieldProps {
  readonly controls: PreferenceControls;
}

export const ScreenWarningField = (props: ScreenWarningFieldProps) => {
  const { preferences, warnAboutScreens } = props.controls;
  const [isAsking, setIsAsking] = createSignal(false);
  const isWarning = followSource(preferences, (source) => source.isWarningAboutScreens);
  const readText = useWindowTexts();
  return (
    <>
      <CheckField
        title={readText('memenu.settings.other.ignore.wired.ui.warning')}
        isChecked={!isWarning() || isAsking()}
        onChange={(isSkipping) => (isSkipping ? setIsAsking(true) : warnAboutScreens(true))}
      />
      <Show when={isAsking()}>
        <ModalCard
          look="warning"
          frame="red"
          title={readText('wired.ui.safety.ignore.title')}
          text={`${readText('wired.ui.safety.ignore.message')}\n\n${readText('wired.ui.safety.ignore.note')}`}
          onClose={() => setIsAsking(false)}
        >
          {(close) => {
            const secondsLeft = waitForReading();
            return (
              <>
                <PushButton
                  isDisabled={secondsLeft() > 0}
                  onPress={() => {
                    warnAboutScreens(false);
                    close();
                  }}
                >
                  {secondsLeft() > 0
                    ? readText('wired.ui.safety.ignore.countdown', { seconds: secondsLeft() })
                    : readText('wired.ui.safety.ignore.confirm')}
                </PushButton>
                <PushButton onPress={close}>{readText('wired.ui.safety.ignore.cancel')}</PushButton>
              </>
            );
          }}
        </ModalCard>
      </Show>
    </>
  );
};
