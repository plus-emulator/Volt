import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';

const ContractPanel = lazy(() => import('../contract-panel/contract-panel.tsx'), { export: 'ContractPanel' });

export const OpenContract = (props: { readonly controls: WiredChestControls }) => {
  const contract = followSource(props.controls.chests, ({ content }) => content.contract);
  return (
    <LoadedPanel>
      <Show when={contract()} keyed>
        {(opened) => <ContractPanel controls={props.controls} contract={opened} />}
      </Show>
    </LoadedPanel>
  );
};
