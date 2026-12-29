import { createMemo, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { PhotoEffect } from '../camera-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import type { PhotoLayer } from './develop-photo.ts';
import { DevelopedPhoto } from './developed-photo.tsx';
import { loadPicture } from './load-picture.ts';

interface EffectSampleProps {
  readonly effect: PhotoEffect;
  readonly photo: HTMLImageElement;
  readonly locateImage: (path: string) => string;
  readonly onReady: (layer: PhotoLayer) => void;
}

interface EffectCellProps extends Omit<EffectSampleProps, 'onReady'> {
  readonly cameraLevel: number;
  readonly isSelected: boolean;
  readonly onSelect: (layer: PhotoLayer) => void;
}

const SAMPLE_SIZE = 56;
const OVERLAY_FOLDER = 'Habbo-Stories';

const EffectSample = (props: EffectSampleProps) => {
  const layer = createMemo(async (): Promise<PhotoLayer | undefined> => {
    const { effect, locateImage } = props;
    if (effect.kind === 'color') return { effect, strength: 1 };
    const picture = await loadPicture(locateImage(`${OVERLAY_FOLDER}/${effect.name}.png`));
    return picture && { effect, picture, strength: 1 };
  });
  return (
    <Show when={layer()} keyed fallback="Missing">
      {(shown) => {
        props.onReady(shown);
        return <DevelopedPhoto photo={props.photo} layers={[shown]} isZoomed={false} size={SAMPLE_SIZE} />;
      }}
    </Show>
  );
};

export const EffectCell = (props: EffectCellProps) => {
  let layer: PhotoLayer | undefined;
  const isLocked = () => props.effect.neededLevel > props.cameraLevel;
  const title = () =>
    isLocked() ? `${props.effect.title}, needs camera level ${props.effect.neededLevel}` : props.effect.title;
  return (
    <IconCell
      title={title()}
      label={title()}
      isSelected={props.isSelected}
      onSelect={() => {
        if (layer) props.onSelect(layer);
      }}
    >
      <Show when={!isLocked()} fallback={<ArtIcon name="effect-locked" title={`Level ${props.effect.neededLevel}`} />}>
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
    </IconCell>
  );
};
