import type { CameraPhoto } from '@volt/world';
import { createSignal, Match, onSettled, Switch } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { AimWindow } from './aim-window.tsx';
import { CameraAlert } from './camera-alert.tsx';
import { PhotoCheckout } from './photo-checkout.tsx';
import { PhotoEditor } from './photo-editor.tsx';

interface CameraPanelProps {
  readonly controls: CameraControls;
  readonly onClose: () => void;
}

export const CameraPanel = (props: CameraPanelProps) => {
  loadPanelArt('camera');
  const readText = useWindowTexts();
  const { camera, commands, progress, requestAchievements } = props.controls;
  const isBlocked = followSource(camera, (source) => source.isBlocked);
  const [shot, setShot] = createSignal<CameraPhoto>();
  const [isBuying, setIsBuying] = createSignal(false);
  const edit = (chosen: CameraPhoto): void => {
    camera.putPrintAway();
    setShot(chosen);
  };
  const aimAgain = (): void => {
    setIsBuying(false);
    setShot(undefined);
  };
  onSettled(() => {
    commands.requestPrices();
    if (!progress.achievements) requestAchievements();
  });
  return (
    <Switch fallback={<AimWindow controls={props.controls} onEdit={edit} onClose={props.onClose} />}>
      <Match when={isBlocked()}>
        <CameraAlert
          title={readText('camera.interface.title')}
          text="Nobody can take photos in this room."
          onClose={props.onClose}
        />
      </Match>
      <Match when={isBuying()}>
        <PhotoCheckout controls={props.controls} onClose={aimAgain} />
      </Match>
      <Match when={shot()} keyed>
        {(chosen) => (
          <PhotoEditor
            shot={chosen}
            controls={props.controls}
            onOrder={(order) => {
              commands.orderPrint(order);
              setIsBuying(true);
            }}
            onCancel={aimAgain}
            onClose={props.onClose}
          />
        )}
      </Match>
    </Switch>
  );
};
