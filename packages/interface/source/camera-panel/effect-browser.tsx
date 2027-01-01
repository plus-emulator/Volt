import { countReachedLevels, type Progress } from '@volt/world';
import { createMemo, createSignal, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { PhotoEffect } from '../camera-controls.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import scrollStyles from '../plain-scrollbar/plain-scrollbar.module.css';
import type { PhotoEdit } from './create-photo-edit.ts';
import { EffectCell } from './effect-cell.tsx';
import styles from './photo-editor.module.css';

interface EffectBrowserProps {
  readonly controls: Pick<HotelControls, 'camera' | 'locateImage' | 'progress'>;
  readonly photo: HTMLImageElement;
  readonly edit: PhotoEdit;
}

type EffectTab = 'color' | 'texture';

const CAMERA_ACHIEVEMENT = /^ACH_CameraPhotoCount\d/;
const TABS: readonly { readonly name: EffectTab; readonly title: string }[] = [
  { name: 'color', title: 'Colours' },
  { name: 'texture', title: 'Textures and frames' },
];

const findTab = ({ kind }: PhotoEffect): EffectTab => (kind === 'color' ? 'color' : 'texture');

const findCameraLevel = ({ achievements }: Progress): number => {
  const achievement = achievements?.values().find(({ badgeCode }) => CAMERA_ACHIEVEMENT.test(badgeCode));
  return achievement ? countReachedLevels(achievement) : 0;
};

export const EffectBrowser = (props: EffectBrowserProps) => {
  loadPanelArt('plain-scrollbar');
  const [tab, setTab] = createSignal<EffectTab>('color');
  const effects = createMemo(() => props.controls.camera.loadPhotoEffects());
  const cameraLevel = followSource(props.controls.progress.progress, findCameraLevel);
  const isActive = (name: string) => props.edit.layers().some(({ effect }) => effect.name === name);
  const openTab = (name: EffectTab): void => {
    props.edit.stopChoosing();
    setTab(name);
  };
  return (
    <div class={styles['browser']}>
      <div class={styles['tabs']}>
        <For each={TABS}>
          {({ name, title }) => (
            <button
              type="button"
              title={title}
              aria-pressed={name === tab() ? 'true' : 'false'}
              onClick={() => openTab(name)}
            >
              <ArtIcon name={`${name}-effects`} title={title} />
            </button>
          )}
        </For>
      </div>
      <ul class={[styles['effects'], scrollStyles['plain']]}>
        <For each={effects().filter((effect) => findTab(effect) === tab())}>
          {(effect) => (
            <EffectCell
              effect={effect}
              photo={props.photo}
              cameraLevel={cameraLevel()}
              locateImage={props.controls.locateImage}
              isActive={isActive(effect.name)}
              isChosen={props.edit.chosen()?.effect.name === effect.name}
              onChoose={props.edit.choose}
              onRemove={() => props.edit.remove(effect.name)}
            />
          )}
        </For>
      </ul>
    </div>
  );
};
