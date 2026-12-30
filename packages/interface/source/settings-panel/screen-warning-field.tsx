import { createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { CountdownButton, waitForReading } from '../countdown-button/countdown-button.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { PreferenceControls } from '../preference-controls.ts';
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
          title={readText('wired.ui.safety.ignore.title')}
          text={`${readText('wired.ui.safety.ignore.message')}\n\n${readText('wired.ui.safety.ignore.note')}`}
          onClose={() => setIsAsking(false)}
        >
          {(close) => {
            const secondsLeft = waitForReading();
            return (
              <>
                <LinkButton onPress={close}>{readText('wired.ui.safety.ignore.cancel')}</LinkButton>
                <CountdownButton
                  title={readText('wired.ui.safety.ignore.confirm')}
                  secondsLeft={secondsLeft()}
                  onPress={() => {
                    warnAboutScreens(false);
                    close();
                  }}
                />
              </>
            );
          }}
        </ModalCard>
      </Show>
    </>
  );
};
