import { lazy, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';

const ChestPanel = lazy(() => import('../chest-panel/chest-panel.tsx'), { export: 'ChestPanel' });
const ContractPanel = lazy(() => import('../contract-panel/contract-panel.tsx'), { export: 'ContractPanel' });

export const OpenChests = (props: {
  readonly controls: Pick<
    HotelControls,
    | 'building'
    | 'contents'
    | 'links'
    | 'locateImage'
    | 'player'
    | 'profile'
    | 'purse'
    | 'room'
    | 'wired'
    | 'wiredChests'
  >;
}) => {
  const content = followSource(props.controls.wiredChests.chests, (source) => source.content);
  return (
    <>
      <Show when={content().chest}>
        {(opened) => (
          <LoadedPanel when={opened().furnitureId} isKeyed>
            <ChestPanel controls={props.controls} chest={opened()} />
          </LoadedPanel>
        )}
      </Show>
      <LoadedPanel when={content().contract} isKeyed>
        {(opened) => <ContractPanel controls={props.controls} contract={opened()} />}
      </LoadedPanel>
    </>
  );
};
