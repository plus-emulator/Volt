import { loadPanelArt, type PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { type AreaOutline, PICTURE_WIDTH } from '../area-outlines.ts';
import type { ShownMoments } from '../find-moments.ts';
import { locatePicture } from '../locate-picture.ts';
import styles from './hotel-scene.module.css';

interface PointedAreaProps {
  readonly hotel: PluginApi;
  readonly moments: ShownMoments;
  readonly outline: AreaOutline;
  readonly title: string;
}

export const PointedArea = (props: PointedAreaProps) => {
  loadPanelArt('selected-avatar');
  return (
    <>
      <div
        class={styles['lift']}
        style={{ '--area-outline': props.outline.clipPath }}
        data-moment={props.moments.current}
        aria-hidden="true"
      >
        <div class={styles['frame']}>
          <img class={styles['picture']} src={locatePicture(props.hotel, props.moments.current)} alt="" />
          <Show when={props.moments.nextStrength > 0}>
            <img
              class={styles['picture']}
              style={{ opacity: props.moments.nextStrength }}
              src={locatePicture(props.hotel, props.moments.next)}
              alt=""
            />
          </Show>
        </div>
      </div>
      <div
        class={styles['mark']}
        style={{
          '--area-x': props.outline.x - PICTURE_WIDTH / 2,
          '--area-y': props.outline.y,
          '--area-top': props.outline.top,
        }}
        aria-hidden="true"
      >
        <svg class={styles['arrow']} viewBox="0 0 20 26">
          <path d="M7 1h6v12h6L10 25 1 13h6z" />
        </svg>
        <div class={styles['card']}>{props.title}</div>
      </div>
    </>
  );
};
