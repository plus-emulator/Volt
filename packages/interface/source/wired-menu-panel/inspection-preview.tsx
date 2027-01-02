import { FURNITURE_HOLDER, PLAYER_HOLDER, readPick, type WiredSubject } from '@volt/world';
import { createMemo, Loading, Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { BoxMarker } from './box-marker.tsx';
import styles from './inspection-page.module.css';
import parts from './wired-parts.module.css';

interface InspectionPreviewProps {
  readonly controls: Pick<HotelControls, 'building' | 'locateImage' | 'picking' | 'room'>;
  readonly subject: WiredSubject;
  readonly boxIds: readonly number[];
}

const TOWARDS_VIEWER = 4;
const WIDEST_IMAGE = 134;
const TALLEST_IMAGE = 219;

const isTooLarge = (image: ImageData | undefined): boolean =>
  image !== undefined && (image.width > WIDEST_IMAGE || image.height > TALLEST_IMAGE);

const FurniturePreview = (props: Pick<InspectionPreviewProps, 'controls' | 'subject'>) => {
  const image = createMemo(async () => {
    const reference = readPick(props.subject.objectId);
    const furniture = props.controls.room.findFurniture(reference);
    if (!furniture) return undefined;
    const { state, typeId } = furniture;
    const painter = await props.controls.building.loadFurniturePainter({ kind: reference.kind, state, typeId });
    return painter?.paint(TOWARDS_VIEWER, state);
  });
  return (
    <Loading>
      <span class={styles['furniture']} data-halved={isTooLarge(image()) ? '' : undefined}>
        <PaintedImage image={image()} />
      </span>
    </Loading>
  );
};

export const InspectionPreview = (props: InspectionPreviewProps) => {
  const text = useWiredTexts();
  const isFurniture = () => props.subject.holder === FURNITURE_HOLDER;
  const isPlayer = () => props.subject.holder === PLAYER_HOLDER;
  const avatar = () => (isPlayer() ? props.controls.room.avatars.get(props.subject.objectId) : undefined);
  return (
    <section>
      <h4 class={parts['heading']}>{text('wiredmenu.inspection.preview')}</h4>
      <div class={[parts['slot'], styles['preview']]}>
        <Switch fallback={<ArtIcon name="wired-globe" title="" />}>
          <Match when={isFurniture() && props.subject.objectId !== 0}>
            <FurniturePreview controls={props.controls} subject={props.subject} />
          </Match>
          <Match when={avatar()}>{(shown) => <FigureImage avatar={shown()} />}</Match>
          <Match when={isFurniture() || isPlayer()}>
            <span class={styles['instruction']}>
              {text(`wiredmenu.inspection.preview_${isFurniture() ? 'furni' : 'user'}_instruction`)}
            </span>
          </Match>
        </Switch>
        <Show when={isFurniture()}>
          <BoxMarker controls={props.controls} boxIds={props.boxIds} subject={props.subject} />
        </Show>
      </div>
    </section>
  );
};
