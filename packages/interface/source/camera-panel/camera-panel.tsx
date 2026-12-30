import type { CameraPhoto } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import type { CameraControls } from '../camera-controls.ts';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { AimPage } from './aim-page.tsx';
import { PhotoEditor } from './photo-editor.tsx';
import { PrintPage } from './print-page.tsx';

interface CameraPanelProps {
  readonly controls: CameraControls;
  readonly onClose: () => void;
}

export const CameraPanel = (props: CameraPanelProps) => {
  loadPanelArt('camera');
  const { camera, progress, requestAchievements } = props.controls;
  const [shot, setShot] = createSignal<CameraPhoto | undefined>();
  const print = followSource(camera, (source) => source.print);
  const editShot = (chosen: CameraPhoto): void => {
    camera.putPrintAway();
    setShot(chosen);
  };
  onSettled(() => {
    if (!progress.achievements) requestAchievements();
  });
  return (
    <Panel
      title="Camera"
      frame="gray"
      isSeeThrough={!shot()}
      rules={{ place: 'center', dragArea: shot() && print() ? 'window' : 'title' }}
      onClose={props.onClose}
    >
      <Show when={shot()} keyed fallback={<AimPage controls={props.controls} onChooseShot={editShot} />}>
        {(chosen) => (
          <>
            <div hidden={print() !== undefined}>
              <PhotoEditor shot={chosen} controls={props.controls} onBack={() => setShot(undefined)} />
            </div>
            <Show when={print()} keyed>
              {(finished) => <PrintPage print={finished} controls={props.controls} />}
            </Show>
          </>
        )}
      </Show>
    </Panel>
  );
};
