import { isContractComplete, type WiredContract } from '@volt/world';
import { createSignal, Loading, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import styles from './contract-panel.module.css';
import { PaymentFields } from './payment-fields.tsx';
import { PaymentRules } from './payment-rules.tsx';
import { RewardFields } from './reward-fields.tsx';
import { RuleEditor } from './rule-editor.tsx';

interface ContractPanelProps {
  readonly controls: WiredChestControls;
  readonly contract: WiredContract;
}

const CONTRACT_TITLES: Readonly<Record<WiredContract['kind'], string>> = {
  payment: 'Payment contract',
  trade: 'Trade contract',
  reward: 'Reward contract',
};

export const ContractPanel = (props: ContractPanelProps) => {
  const { building, trading, wired } = props.controls;
  const canChange = followSource(wired, (source) => source.canChange);
  const [draft, setDraft] = createSignal<WiredContract>(() => props.contract);
  const change = (wanted: Partial<WiredContract>): void => {
    setDraft((previous) => ({ ...previous, ...wanted }));
  };
  const save = (): void =>
    trading.saveContract({ ...draft(), payments: draft().payments.filter((payment) => payment.length > 0) });
  const fields = () => ({ contract: draft(), building, canChange: canChange(), onChange: change });
  return (
    <Panel title={CONTRACT_TITLES[draft().kind]} onClose={trading.closeContract}>
      <Loading>
        <div>
          <fieldset class={styles['contract']} disabled={!canChange()}>
            <Show when={draft().kind === 'payment'}>
              <PaymentFields {...fields()} />
            </Show>
            <Show when={draft().kind === 'trade'}>
              <PaymentRules {...fields()} />
            </Show>
            <Show when={draft().kind !== 'payment'}>
              <RuleEditor
                title="Players get"
                rule={draft().reward}
                building={building}
                canChange={canChange()}
                onChange={(reward) => change({ reward })}
              />
            </Show>
            <Show when={draft().kind === 'reward'}>
              <RewardFields {...fields()} />
            </Show>
          </fieldset>
        </div>
        <Show when={canChange()} fallback={<p class={styles['notice']}>You may look at this contract only.</p>}>
          <div class={styles['commands']}>
            <ButtonRow>
              <PushButton isMainAction isDisabled={!isContractComplete(draft())} onPress={save}>
                Save
              </PushButton>
            </ButtonRow>
          </div>
        </Show>
      </Loading>
    </Panel>
  );
};
