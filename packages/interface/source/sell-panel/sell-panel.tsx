import type { MarketplaceRules } from '@volt/world';
import { createMemo, onSettled, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { followSource } from '../follow-source.ts';
import { MarketHistory } from '../marketplace/market-history.tsx';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { NumberField } from '../number-field/number-field.tsx';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { createSale, type Sale } from './create-sale.ts';
import styles from './sell-panel.module.css';

interface SellPanelProps {
  readonly stack: FurnitureStack;
  readonly controls: MarketplaceControls;
  readonly onClose: () => void;
}

interface SaleFormProps extends SellPanelProps {
  readonly rules: MarketplaceRules;
}

interface SaleTermsProps extends Pick<Sale, 'amount' | 'confirmation' | 'price' | 'proceeds'> {
  readonly offerHours: number;
}

const SaleTerms = (props: SaleTermsProps) => (
  <p>
    <Show
      when={props.confirmation.stage() === 'choosing'}
      fallback={
        <>
          Sell {props.amount()} for <b>{props.price()} credits</b> each?
        </>
      }
    >
      A buyer pays {props.price()} credits and you get <b>{props.proceeds()} credits</b> for each. Unsold furniture
      waits for you after {props.offerHours} hours.
    </Show>
  </p>
);

const SaleForm = (props: SaleFormProps) => {
  const sale = createSale(props);
  const { amount, confirmation, mostAmount, price } = sale;
  const describer = createMemo(() => props.controls.loadDescriber());
  return (
    <>
      <strong>{describer()(props.stack.top).title}</strong>
      <MarketHistory furniture={props.stack.top} controls={props.controls} />
      <fieldset class={styles['fields']} disabled={confirmation.stage() !== 'choosing'}>
        <NumberField
          title="Price of each"
          value={price()}
          least={props.rules.lowestPrice}
          most={props.rules.highestPrice}
          onChange={sale.setPrice}
        />
        <NumberField
          title={`How many of ${mostAmount}`}
          value={amount()}
          least={1}
          most={mostAmount}
          onChange={sale.setAmount}
        />
      </fieldset>
      <SaleTerms {...sale} offerHours={props.rules.offerHours} />
      <output>{sale.notice()}</output>
      <ButtonRow>
        <ConfirmationButtons
          title="Sell"
          confirmation={confirmation}
          canStart={sale.canStart()}
          onStart={() => confirmation.ask()}
          onConfirm={sale.sell}
        />
      </ButtonRow>
    </>
  );
};

export const SellPanel = (props: SellPanelProps) => {
  const { commands, marketplace } = props.controls;
  const rules = followSource(marketplace, (source) => source.rules);
  onSettled(commands.requestRules);
  return (
    <Panel title="Sell in the marketplace" onClose={props.onClose}>
      <PanelBody>
        <Show when={rules()} fallback="Loading…">
          {(loadedRules) => (
            <Show when={loadedRules().isOpen} fallback="The marketplace is closed.">
              <SaleForm {...props} rules={loadedRules()} />
            </Show>
          )}
        </Show>
      </PanelBody>
    </Panel>
  );
};
