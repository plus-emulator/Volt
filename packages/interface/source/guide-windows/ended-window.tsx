import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { StageOf } from './find-stage.ts';
import { ClosedWindow } from './closed-window.tsx';
import { LostWindow } from './lost-window.tsx';
import { RatingWindow } from './rating-window.tsx';

export interface EndedWindowProps {
  readonly stage: StageOf<'ended'>;
  readonly controls: Pick<HotelControls, 'guides' | 'profile'>;
  readonly onReport: () => void;
}

export const EndedWindow = (props: EndedWindowProps) => (
  <Show
    when={!props.stage.session.isGuide}
    fallback={<ClosedWindow stage={props.stage} commands={props.controls.guides.commands} onReport={props.onReport} />}
  >
    <Show when={props.stage.end === 'interrupted'} fallback={<RatingWindow {...props} />}>
      <LostWindow {...props} />
    </Show>
  </Show>
);
