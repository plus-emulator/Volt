import type { ResolutionOffer, ResolutionProgress } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { ResolutionChooser } from './resolution-chooser.tsx';
import { RunningResolution } from './running-resolution.tsx';

interface OpenedResolutionProps {
  readonly opened: ResolutionOffer | ResolutionProgress;
  readonly controls: Pick<HotelControls, 'badges' | 'campaigns'>;
}

export const OpenedResolution = (props: OpenedResolutionProps) => (
  <Show
    when={props.opened.kind === 'offer' && props.opened}
    fallback={
      <Show when={props.opened.kind === 'progress' && props.opened}>
        {(running) => <RunningResolution running={running()} controls={props.controls} />}
      </Show>
    }
  >
    {(offer) => <ResolutionChooser offer={offer()} controls={props.controls} />}
  </Show>
);
