import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const OpenedResolution = lazy(() => import('../resolution-panel/opened-resolution.tsx'), {
  export: 'OpenedResolution',
});
const CompletedResolution = lazy(() => import('../resolution-panel/completed-resolution.tsx'), {
  export: 'CompletedResolution',
});

export const OpenResolutions = (props: { readonly controls: Pick<HotelControls, 'badges' | 'campaigns'> }) => {
  const { resolutions } = props.controls.campaigns;
  const opened = followSource(resolutions, (source) => source.opened);
  const completedBadgeCode = followSource(resolutions, (source) => source.completedBadgeCode);
  return (
    <>
      <LoadedPanel when={opened()}>
        {(shown) => <OpenedResolution opened={shown()} controls={props.controls} />}
      </LoadedPanel>
      <LoadedPanel when={completedBadgeCode()}>
        {(badgeCode) => <CompletedResolution badgeCode={badgeCode()} controls={props.controls} />}
      </LoadedPanel>
    </>
  );
};
