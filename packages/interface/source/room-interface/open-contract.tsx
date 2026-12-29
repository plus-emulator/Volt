import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';

const ContractPanel = lazy(() => import('../contract-panel/contract-panel.tsx'), { export: 'ContractPanel' });

export const OpenContract = (props: { readonly controls: WiredChestControls }) => {
  const contract = followSource(props.controls.chests, ({ content }) => content.contract);
  return (
    <LoadedPanel when={contract()} isKeyed>
      {(opened) => <ContractPanel controls={props.controls} contract={opened()} />}
    </LoadedPanel>
  );
};
