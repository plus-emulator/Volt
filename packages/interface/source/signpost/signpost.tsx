import { createSignal, onCleanup, Show } from 'solid-js';
import { followLandmark } from '../follow-landmark.ts';
import type { Landmark } from '../landmarks.ts';
import { claimHighestLayer } from '../panel/layers.ts';
import { loadPanelArt } from '../panel-art.ts';
import styles from './signpost.module.css';

interface SignpostProps {
  readonly landmark: Landmark;
  readonly onReach: () => void;
}

export const Signpost = (props: SignpostProps) => {
  const [layer] = createSignal(claimHighestLayer());
  const leaving = new AbortController();
  const side = followLandmark(() => props.landmark, {
    anchorName: '--signpost',
    onFound: (button) => button.addEventListener('click', () => props.onReach(), { signal: leaving.signal }),
    onMissing: () => props.onReach(),
  });
  onCleanup(() => leaving.abort());
  loadPanelArt('tips');
  return (
    <Show when={side()}>
      {(shown) => (
        <span class={styles['arrow']} data-side={shown()} style={{ 'z-index': layer() }} aria-hidden="true" />
      )}
    </Show>
  );
};
