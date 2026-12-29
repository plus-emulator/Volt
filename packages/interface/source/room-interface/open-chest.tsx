import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';

const ChestPanel = lazy(() => import('../chest-panel/chest-panel.tsx'), { export: 'ChestPanel' });

export const OpenChest = (props: { readonly controls: WiredChestControls }) => {
  const chest = followSource(props.controls.chests, ({ content }) => content.chest);
  return (
    <LoadedPanel>
      <Show when={chest()}>
        {(opened) => (
          <Show when={opened().furnitureId} keyed>
            <ChestPanel controls={props.controls} chest={opened()} />
          </Show>
        )}
      </Show>
    </LoadedPanel>
  );
};
