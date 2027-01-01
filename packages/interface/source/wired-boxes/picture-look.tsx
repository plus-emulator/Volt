import type { VariablePicture } from '@volt/world';
import { createMemo, createSignal, lazy } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { LayerSize } from '../variable-pictures/layers.ts';
import { Fields, Section } from '../wired-fields/section.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './picture-look.module.css';
import type { PictureKind } from './picture-styles.ts';
import { chooseValue, FIRST_VALUE, previewPicture, readPreviewed } from './preview-picture.ts';

const PictureCanvas = lazy(() => import('../variable-pictures/picture-canvas.tsx'), { export: 'PictureCanvas' });

interface PictureLookParts {
  readonly kind: PictureKind;
  readonly style: WiredField;
  readonly fields: readonly WiredField[];
}

const DOUBLE = 2;
const WIDEST = 280;
const TALLEST = 96;

const findZoom = ({ height, width }: LayerSize): number =>
  width * DOUBLE <= WIDEST && height * DOUBLE <= TALLEST ? DOUBLE : 1;

const Preview = (props: { readonly form: WiredForm; readonly kind: PictureKind }) => {
  const [value, setValue] = createSignal(FIRST_VALUE);
  const [zoom, setZoom] = createSignal(1);
  const previewed = createMemo(() => readPreviewed(props.form, props.kind));
  const shown = createMemo(() => previewPicture(previewed(), value()));
  let zoomedPicture: VariablePicture | undefined;
  const fitZoom = (size: LayerSize): void => {
    const { picture } = previewed();
    if (zoomedPicture === picture) return;
    zoomedPicture = picture;
    setZoom(findZoom(size));
  };
  const randomize = () => props.form.text('wiredfurni.params.variablefx.preview.randomize');
  return (
    <div class={styles['preview']}>
      <span>{props.form.text('wiredfurni.params.variablefx.preview')}</span>
      <span>{props.form.text('wiredfurni.params.variablefx.preview.zoom', { level: zoom() })}</span>
      <div class={styles['picture']} style={{ zoom: zoom() }}>
        <LoadedPanel when={true}>
          <PictureCanvas
            shown={shown()}
            isSeen={true}
            locateArt={(name) => `${props.form.controls.wired.pictureArtUrl}/${name}.png`}
            onPaint={fitZoom}
          />
        </LoadedPanel>
      </div>
      <button
        class={styles['randomize']}
        type="button"
        title={randomize()}
        aria-label={randomize()}
        onClick={() => setValue((previous) => chooseValue(previewed(), previous))}
      >
        <ArtIcon name="randomize" title="" />
      </button>
    </div>
  );
};

export const pictureLook =
  ({ fields, kind, style: Style }: PictureLookParts): WiredField =>
  (props) => (
    <Section
      title={props.form.text('wiredfurni.params.variablefx.visualization.style')}
      beside={
        <div class={styles['style']}>
          <Style form={props.form} />
        </div>
      }
    >
      <div class={styles['look']}>
        <Preview form={props.form} kind={kind} />
        <div class={styles['settings']}>
          <span>{props.form.text('wiredfurni.params.variablefx.visualization')}</span>
          <Fields form={props.form} fields={fields} />
        </div>
      </div>
    </Section>
  );
