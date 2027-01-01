import type { CameraPhoto } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createHelpOpener } from '../help-page-opener.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { AimAlert } from './aim-alert.tsx';
import { AimView } from './aim-view.tsx';
import styles from './aim-window.module.css';
import { createShotChoice } from './create-shot-choice.ts';
import { ShotRoll } from './shot-roll.tsx';

interface AimWindowProps {
  readonly controls: Pick<HotelControls, 'camera' | 'openHelpPage'>;
  readonly onEdit: (shot: CameraPhoto) => void;
  readonly onClose: () => void;
}

const AIM_RULES: WindowRules = { place: 'center' };

export const AimWindow = (props: AimWindowProps) => {
  const readText = useWindowTexts();
  const { camera, commands, viewfinder } = props.controls.camera;
  let frame: HTMLElement | undefined;
  const isBusy = followSource(camera, ({ awaitedRequest }) => awaitedRequest !== undefined);
  const choice = createShotChoice(camera, commands.discardShot);
  const [flashCount, setFlashCount] = createSignal(0);
  const pressShutter = (): void => {
    if (choice.viewed()) {
      choice.stopViewing();
    } else if (frame) {
      viewfinder.takeShot(frame, choice.position());
      setFlashCount((count) => count + 1);
    }
  };
  const holdFrame = (element: HTMLElement): void => {
    frame = element;
  };
  return (
    <Panel
      title={readText('camera.interface.title')}
      frame="gray"
      isSeeThrough
      rules={AIM_RULES}
      onHelp={createHelpOpener(props.controls, 'camera')}
      onClose={props.onClose}
    >
      <div class={styles['aim']} style={{ '--pixel-size': viewfinder.pixelSize() }}>
        <Show when={choice.hasRoll()}>
          <ShotRoll choice={choice} />
        </Show>
        <div class={styles['body']} data-aiming={choice.viewed() ? undefined : ''}>
          <AimView
            controls={props.controls.camera}
            shot={choice.viewed()}
            flashCount={flashCount()}
            onFrame={holdFrame}
            onEdit={props.onEdit}
          />
          <button class={styles['shutter']} type="button" disabled={isBusy()} onClick={pressShutter}>
            <ArtIcon name="shutter" title={readText('camera.take.photo.button.tooltip')} />
          </button>
        </div>
        <AimAlert notice={choice.notice()} onClose={choice.forgetNotice} />
      </div>
    </Panel>
  );
};
