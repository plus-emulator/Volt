import type { CameraPhoto } from '@volt/world';
import { createSignal, Match, onSettled, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { AimWindow } from './aim-window.tsx';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { PhotoCheckout } from './photo-checkout.tsx';
import { PhotoEditor } from './photo-editor.tsx';

interface CameraPanelProps {
  readonly controls: Pick<
    HotelControls,
    'camera' | 'locateImage' | 'openHelpPage' | 'openPanel' | 'progress' | 'purse'
  >;
  readonly onClose: () => void;
}

export const CameraPanel = (props: CameraPanelProps) => {
  loadPanelArt('camera');
  const readText = useWindowTexts();
  const { progress } = props.controls.progress;
  const { requestAchievements } = props.controls.progress.commands;
  const { camera, commands } = props.controls.camera;
  const isBlocked = followSource(camera, (source) => source.isBlocked);
  const [shot, setShot] = createSignal<CameraPhoto>();
  const [isBuying, setIsBuying] = createSignal(false);
  const aimAgain = (): void => {
    setIsBuying(false);
    setShot(undefined);
  };
  onSettled(() => {
    if (!progress.achievements) requestAchievements();
  });
  return (
    <Switch fallback={<AimWindow controls={props.controls} onEdit={setShot} onClose={props.onClose} />}>
      <Match when={isBlocked()}>
        <PlainAlert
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
