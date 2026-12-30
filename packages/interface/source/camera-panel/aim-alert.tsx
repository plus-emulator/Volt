import { Match, Switch } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { CameraAlert } from './camera-alert.tsx';
import type { AimNotice } from './create-shot-choice.ts';

interface AimAlertProps {
  readonly notice: AimNotice | undefined;
  readonly onClose: () => void;
}

const REFUSED =
  'The hotel did not take this photo. Wait a few seconds before you try again. There is also a limit for each day.';

export const AimAlert = (props: AimAlertProps) => {
  const readText = useWindowTexts();
  return (
    <Switch>
      <Match when={props.notice === 'full'}>
        <CameraAlert
          title={readText('camera.full.header')}
          text={readText('camera.full.body')}
          onClose={props.onClose}
        />
      </Match>
      <Match when={props.notice === 'refused'}>
        <CameraAlert title={readText('generic.alert.title')} text={REFUSED} onClose={props.onClose} />
      </Match>
    </Switch>
  );
};
