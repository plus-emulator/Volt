import type { ShownPicture } from '@volt/world';
import { createEffect, createMemo, createSignal, Show, untrack } from 'solid-js';
import { approachTarget, type MovingAmount, moveAmount } from './ease-amount.ts';
import { LayerShelf } from './layer-shelf.ts';
import type { PictureArt } from './layers.ts';
import { loadArt } from './load-art.ts';
import { type PaintedSize, paintPicture, type PictureCanvases } from './paint-picture.ts';
import type { FillArea } from './picture-content.ts';
import { findPictureKind, hasWholeArt, listPictureArt } from './picture-kinds.ts';
import { readFilledPart } from './picture-range.ts';
import styles from './variable-pictures.module.css';

interface PictureCanvasProps {
  readonly shown: ShownPicture;
  readonly locateArt: (name: string) => string;
  readonly onPaint?: (size: PaintedSize) => void;
}

const hasSameLook = (previous: ShownPicture, next: ShownPicture): boolean =>
  previous.picture === next.picture &&
  previous.value === next.value &&
  previous.range === next.range &&
  previous.options === next.options;

const followArt = (props: PictureCanvasProps) => {
  const [art, setArt] = createSignal<PictureArt>();
  const names = createMemo(() => listPictureArt(props.shown).join(' '));
  createEffect(names, (wanted) => {
    let isWanted = true;
    const load = async (): Promise<void> => {
      const loaded = await loadArt(wanted.split(' '), props.locateArt);
      if (isWanted) setArt(loaded);
    };
    void load();
    return () => {
      isWanted = false;
    };
  });
  return art;
};

const followPainting = (props: PictureCanvasProps, canvases: PictureCanvases) => {
  const [stripedArea, setStripedArea] = createSignal<FillArea>();
  const art = followArt(props);
  const shown = createMemo(() => props.shown, { equals: hasSameLook });
  let moving: MovingAmount | undefined;
  createEffect(
    () => ({ loaded: art(), drawn: shown() }),
    ({ drawn, loaded }) => {
      if (!(loaded && hasWholeArt(drawn, loaded))) return undefined;
      const { motion, readTarget } = findPictureKind(drawn.picture.shape);
      const target = readTarget(drawn);
      let state = drawn.isFirst || !moving ? { value: target, speed: 0 } : approachTarget(moving, target, motion);
      const shelf = new LayerShelf();
      let drawnAt = performance.now();
      let frame = 0;
      const draw = (now: number): void => {
        state = moveAmount(state, { milliseconds: Math.max(0, now - drawnAt), target }, motion);
        moving = state;
        drawnAt = now;
        setStripedArea(paintPicture(canvases, { art: loaded, shelf, shown: drawn, value: state.value }));
        props.onPaint?.(canvases.picture);
        if (state.value === target) shelf.clear();
        else frame = requestAnimationFrame(draw);
      };
      draw(drawnAt);
      return () => cancelAnimationFrame(frame);
    },
  );
  const isPlain = createMemo(() => {
    const loaded = art();
    return loaded !== undefined && !hasWholeArt(untrack(shown), loaded);
  });
  return { isPlain, stripedArea };
};

export const PictureCanvas = (props: PictureCanvasProps) => {
  const canvases = { picture: document.createElement('canvas'), stripes: document.createElement('canvas') };
  const { isPlain, stripedArea } = followPainting(props, canvases);
  return (
    <Show when={!isPlain()} fallback={<meter value={readFilledPart(props.shown)} />}>
      <div class={styles['canvas']}>
        {canvases.picture}
        <Show when={stripedArea()}>
          {(area) => (
            <div
              class={styles['stripes']}
              style={{
                '--x': area().x,
                '--y': area().y,
                '--width': area().width,
                '--height': area().height,
              }}
            >
              {canvases.stripes}
            </div>
          )}
        </Show>
      </div>
    </Show>
  );
};
