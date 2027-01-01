import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';

const BreedingRequests = lazy(() => import('../breeding-requests/breeding-requests.tsx'), {
  export: 'BreedingRequests',
});
const BreedingResult = lazy(() => import('../breeding-result/breeding-result.tsx'), { export: 'BreedingResult' });

export const OpenBreeding = (props: {
  readonly controls: Pick<HotelControls, 'building' | 'companions' | 'player' | 'room'>;
}) => {
  const content = followSource(props.controls.companions.breeding, (source) => source.content);
  return (
    <>
      <LoadedPanel when={content().request !== undefined || content().awaited !== undefined || content().isCancelled}>
        <BreedingRequests controls={props.controls} />
      </LoadedPanel>
      <LoadedPanel when={content().bredSeeds}>
        {(seeds) => <BreedingResult seeds={seeds()} controls={props.controls} />}
      </LoadedPanel>
    </>
  );
};
