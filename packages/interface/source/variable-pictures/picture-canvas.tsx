import type { ShownPicture } from '@volt/world';
import { createEffect, createMemo, createSignal, Show, untrack } from 'solid-js';
import { loadPicture } from '../load-picture.ts';
import { LayerShelf } from './layer-shelf.ts';
import type { LayerSize, PictureArt } from './layers.ts';
import { paintPicture, type PictureCanvases } from './paint-picture.ts';
import type { FillArea } from './picture-content.ts';
import { findPictureKind, hasWholeArt, listPictureArt } from './picture-kinds.ts';
import type { PictureMotion } from './picture-motion.ts';
import { readFilledPart } from './picture-range.ts';
import styles from './variable-pictures.module.css';

interface PictureCanvasProps {
  readonly shown: ShownPicture;
  readonly isSeen: boolean;
  readonly locateArt: (name: string) => string;
  readonly onPaint?: (size: LayerSize) => void;
}

const METER_SIZE: LayerSize = { width: 80, height: 16 };

const hasSameLook = (previous: ShownPicture, next: ShownPicture): boolean =>
  previous.picture === next.picture &&
  previous.value === next.value &&
  previous.range === next.range &&
  previous.options === next.options;

const loadArt = async (names: readonly string[], locate: (name: string) => string): Promise<PictureArt> => {
  const layers = await Promise.all(names.map(async (name) => ({ name, layer: await loadPicture(locate(name)) })));
  return new Map(layers.flatMap(({ layer, name }) => (layer ? [[name, layer] as const] : [])));
};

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

const followMotion = () => {
  let motion: PictureMotion | undefined;
  let last: ShownPicture | undefined;
  return (drawn: ShownPicture, now: number, isSeen: boolean): PictureMotion => {
    if (!motion || last?.picture !== drawn.picture || (last !== drawn && (drawn.isFirst || !isSeen))) {
      motion = findPictureKind(drawn.picture.shape).startMotion(drawn, now);
    } else if (last !== drawn) motion.moveTo(drawn, now);
    last = drawn;
    return motion;
  };
};

const followPainting = (props: PictureCanvasProps, canvases: PictureCanvases) => {
  const [stripedArea, setStripedArea] = createSignal<FillArea>();
  const art = followArt(props);
  const shown = createMemo(() => props.shown, { equals: hasSameLook });
  const follow = followMotion();
  createEffect(
    () => ({ loaded: art(), drawn: shown(), isSeen: props.isSeen }),
    ({ drawn, isSeen, loaded }) => {
      const startedAt = performance.now();
      const motion = follow(drawn, startedAt, isSeen);
      if (!(loaded && hasWholeArt(drawn, loaded))) return undefined;
      const shelf = new LayerShelf();
      let frame = 0;
      const draw = (frameTime: number): void => {
        const now = Math.max(startedAt, frameTime);
        setStripedArea(paintPicture(canvases, { art: loaded, shelf, shown: drawn, amount: motion.update(now) }));
        props.onPaint?.(canvases.picture);
        if (isSeen && motion.isMoving(now)) frame = requestAnimationFrame(draw);
        else shelf.clear();
      };
      draw(startedAt);
      return () => cancelAnimationFrame(frame);
    },
  );
  const isPlain = createMemo(() => {
    const loaded = art();
    return loaded !== undefined && !hasWholeArt(untrack(shown), loaded);
  });
  createEffect(isPlain, (isMeter) => {
    if (isMeter) props.onPaint?.(METER_SIZE);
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
