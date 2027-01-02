import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { CompletedResolution } from './completed-resolution.tsx';
import { OpenedResolution } from './opened-resolution.tsx';

export interface ResolutionWindowsProps {
  readonly controls: Pick<HotelControls, 'badges' | 'campaigns'>;
}

export const ResolutionWindows = (props: ResolutionWindowsProps) => {
  const { resolutions } = props.controls.campaigns;
  const opened = followSource(resolutions, (source) => source.opened);
  const completedBadgeCode = followSource(resolutions, (source) => source.completedBadgeCode);
  return (
    <>
      <Show when={opened()}>{(shown) => <OpenedResolution opened={shown()} controls={props.controls} />}</Show>
      <Show when={completedBadgeCode()}>
        {(badgeCode) => <CompletedResolution badgeCode={badgeCode()} controls={props.controls} />}
      </Show>
    </>
  );
};
