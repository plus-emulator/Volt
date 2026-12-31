import { createMemo, Loading, Show } from 'solid-js';
import type { PhotoEffect } from '../camera-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { PhotoLayer } from './develop-photo.ts';
import { DevelopedPhoto } from './developed-photo.tsx';
import { loadPicture } from '../load-picture.ts';
import styles from './photo-editor.module.css';

interface EffectSampleProps {
  readonly effect: PhotoEffect;
  readonly photo: HTMLImageElement;
  readonly locateImage: (path: string) => string;
  readonly onReady: (layer: PhotoLayer) => void;
}

interface EffectCellProps extends Omit<EffectSampleProps, 'onReady'> {
  readonly cameraLevel: number;
  readonly isActive: boolean;
  readonly isChosen: boolean;
  readonly onChoose: (layer: PhotoLayer) => void;
  readonly onRemove: () => void;
}

const SAMPLE_SIZE = 56;
const OVERLAY_FOLDER = 'Habbo-Stories';

const EffectSample = (props: EffectSampleProps) => {
  const layer = createMemo(async (): Promise<PhotoLayer | undefined> => {
    const effect = props.effect;
    if (effect.kind === 'color') return { effect, strength: 1 };
    const picture = await loadPicture(props.locateImage(`${OVERLAY_FOLDER}/${effect.name}.png`));
    return picture && { effect, picture, strength: 1 };
  });
  return (
    <Show when={layer()} keyed fallback={<span data-missing="" />}>
      {(shown) => {
        props.onReady(shown);
        return <DevelopedPhoto photo={props.photo} layers={[shown]} isZoomed={false} size={SAMPLE_SIZE} />;
      }}
    </Show>
  );
};

export const EffectCell = (props: EffectCellProps) => {
  const readText = useWindowTexts();
  let layer: PhotoLayer | undefined;
  const isLocked = () => props.effect.neededLevel > props.cameraLevel;
  const title = () =>
    isLocked() ? `${readText('camera.effect.required.level')} ${props.effect.neededLevel}` : props.effect.title;
  return (
    <li
      class={styles['effect']}
      data-active={props.isActive && props.effect.kind !== 'frame' ? '' : undefined}
      data-chosen={props.isChosen ? '' : undefined}
      data-locked={isLocked() ? '' : undefined}
    >
      <button
        class={styles['sample']}
        type="button"
        title={title()}
        aria-label={title()}
        aria-pressed={props.isActive ? 'true' : 'false'}
        disabled={isLocked()}
        onClick={() => {
          if (layer) props.onChoose(layer);
        }}
      >
        <Show when={!isLocked()}>
          <Loading>
            <EffectSample
              effect={props.effect}
              photo={props.photo}
              locateImage={props.locateImage}
              onReady={(ready) => {
                layer = ready;
              }}
            />
          </Loading>
        </Show>
      </button>
      <Show when={props.isActive}>
        <button
          class={styles['remove']}
          type="button"
          aria-label={`Remove ${props.effect.title}`}
          onClick={() => props.onRemove()}
        />
      </Show>
    </li>
  );
};
