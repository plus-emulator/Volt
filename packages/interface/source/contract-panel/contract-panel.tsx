import type { WiredContract } from '@volt/world';
import { createMemo, Match, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { WiredFormWindow } from '../wired-form-window/wired-form-window.tsx';
import { useWiredTexts, WiredTextProvider } from '../wired-texts.tsx';
import { createContractDraft } from './contract-draft.ts';
import { PartWindow } from './part-window.tsx';
import { PaymentRequirements } from './payment-requirements.tsx';
import { PaymentSections } from './payment-sections.tsx';
import { RewardRequirements } from './reward-requirements.tsx';
import { RewardSections } from './reward-sections.tsx';

interface ContractPanelProps {
  readonly controls: Pick<HotelControls, 'building' | 'wired' | 'wiredChests'>;
  readonly contract: WiredContract;
}

const WIDTH = 262;
const TITLES = {
  payment: 'wiredcontracts.payment_contract.title',
  trade: 'wiredcontracts.trade_contract.title',
  reward: 'wiredcontracts.reward_contract.title',
} as const;

const ContractEditor = (props: ContractPanelProps) => {
  const text = useWiredTexts();
  const { building } = props.controls;
  const { wired } = props.controls.wired;
  const { loadFurnitureList, trading } = props.controls.wiredChests;
  const canChange = followSource(wired, (source) => source.canChange);
  const describer = createMemo(() => building.loadDescriber());
  const draft = createContractDraft(() => props.contract);
  const { contract, edited, editedPart, savePart, stopEditing } = draft;
  const save = (): void =>
    trading.saveContract({ ...contract(), payments: contract().payments.filter((payment) => payment.length > 0) });
  const sections = () => ({ draft, describe: describer() });
  return (
    <>
      <WiredFormWindow
        title={text(TITLES[contract().kind])}
        width={WIDTH}
        canSave={canChange()}
        onSave={save}
        onClose={trading.closeContract}
      >
        <Switch>
          <Match when={contract().kind === 'payment'}>
            <PaymentSections {...sections()} />
          </Match>
          <Match when={contract().kind === 'trade'}>
            <PaymentRequirements {...sections()} />
            <RewardRequirements {...sections()} />
          </Match>
          <Match when={contract().kind === 'reward'}>
            <RewardSections {...sections()} />
          </Match>
        </Switch>
      </WiredFormWindow>
      <Show when={canChange() && edited()} keyed>
        <PartWindow
          part={editedPart()}
          describe={describer()}
          loadFurnitureList={loadFurnitureList}
          onSave={savePart}
          onClose={stopEditing}
        />
      </Show>
    </>
  );
};

export const ContractPanel = (props: ContractPanelProps) => (
  <WiredTextProvider load={props.controls.wired.loadTexts}>
    <ContractEditor {...props} />
  </WiredTextProvider>
);
