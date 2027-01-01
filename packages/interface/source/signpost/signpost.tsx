import { onCleanup, Show } from 'solid-js';
import { followLandmark } from '../follow-landmark.ts';
import type { Landmark } from '../landmarks.ts';
import { loadPanelArt } from '../panel-art.ts';
import { SignpostArrow } from './signpost-arrow.tsx';

interface SignpostProps {
  readonly landmark: Landmark;
  readonly onReach: () => void;
}

export const Signpost = (props: SignpostProps) => {
  const leaving = new AbortController();
  const side = followLandmark(() => props.landmark, {
    anchorName: '--signpost',
    onFound: (button) => button.addEventListener('click', () => props.onReach(), { signal: leaving.signal }),
    onMissing: () => props.onReach(),
  });
  onCleanup(() => leaving.abort());
  loadPanelArt('tips');
  return <Show when={side()}>{(shown) => <SignpostArrow side={shown()} />}</Show>;
};
