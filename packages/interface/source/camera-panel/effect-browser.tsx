import { createMemo, createSignal, For } from 'solid-js';
import { countReachedLevels, type Progress } from '@volt/world';
import type { CameraControls, PhotoEffect } from '../camera-controls.ts';
import { followSource } from '../follow-source.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { Well } from '../well/well.tsx';
import styles from './camera-panel.module.css';
import type { PhotoLayer } from './develop-photo.ts';
import { EffectCell } from './effect-cell.tsx';

interface EffectBrowserProps {
  readonly controls: CameraControls;
  readonly photo: HTMLImageElement;
  readonly layers: readonly PhotoLayer[];
  readonly onSelect: (layer: PhotoLayer) => void;
}

const CAMERA_ACHIEVEMENT = /^ACH_CameraPhotoCount\d/;
const KINDS: readonly SelectOption<PhotoEffect['kind']>[] = [
  { value: 'color', title: 'Colours' },
  { value: 'texture', title: 'Textures' },
  { value: 'frame', title: 'Frames' },
];

const findCameraLevel = ({ achievements }: Progress): number => {
  const achievement = achievements?.values().find(({ badgeCode }) => CAMERA_ACHIEVEMENT.test(badgeCode));
  return achievement ? countReachedLevels(achievement) : 0;
};

export const EffectBrowser = (props: EffectBrowserProps) => {
  const [kind, setKind] = createSignal<PhotoEffect['kind']>('color');
  const effects = createMemo(() => props.controls.loadPhotoEffects());
  const cameraLevel = followSource(props.controls.progress, findCameraLevel);
  const isUsed = (name: string) => props.layers.some(({ effect }) => effect.name === name);
  return (
    <>
      <TabBar tabs={KINDS} chosen={kind()} onChoose={setKind} />
      <Well>
        <div class={styles['effects']}>
          <For
            each={effects().filter((effect) => effect.kind === kind())}
            fallback={<p>This hotel has none of these.</p>}
          >
            {(effect) => (
              <EffectCell
                effect={effect}
                photo={props.photo}
                cameraLevel={cameraLevel()}
                locateImage={props.controls.locateImage}
                isSelected={isUsed(effect.name)}
                onSelect={props.onSelect}
              />
            )}
          </For>
        </div>
      </Well>
    </>
  );
};
