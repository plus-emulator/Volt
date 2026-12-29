import type { MarketplaceRules } from '@volt/world';
import { createMemo, onSettled, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { followSource } from '../follow-source.ts';
import { MarketHistory } from '../marketplace/market-history.tsx';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { NumberInput } from '../number-field/number-input.tsx';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { Well } from '../well/well.tsx';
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

const SaleTerms = (props: Pick<Sale, 'amount' | 'confirmation' | 'price' | 'proceeds'>) => (
  <p class={styles['terms']}>
    <Show
      when={props.confirmation.stage() === 'choosing'}
      fallback={
        <>
          Sell {props.amount()} for <b>{props.price()} credits</b> each?
        </>
      }
    >
      A buyer pays {props.price()} credits and you get <b>{props.proceeds()} credits</b> for each.
    </Show>
  </p>
);

const SaleForm = (props: SaleFormProps) => {
  const sale = createSale(props);
  const { amount, confirmation, mostAmount, price } = sale;
  const describer = createMemo(() => props.controls.loadDescriber());
  const description = () => describer()(props.stack.top);
  return (
    <>
      <div class={styles['furniture']}>
        <span class={styles['picture']}>
          <img src={description().iconUrl} alt="" />
        </span>
        <h3 class={styles['title']}>{description().title}</h3>
      </div>
      <p>Unsold furniture waits for you after {props.rules.offerHours} hours.</p>
      <fieldset class={styles['fields']} disabled={confirmation.stage() !== 'choosing'}>
        <div class={styles['field']}>
          <span>Price of each</span>
          <NumberInput
            label="Price of each"
            value={price()}
            least={props.rules.lowestPrice}
            most={props.rules.highestPrice}
            onChange={sale.setPrice}
          />
        </div>
        <div class={styles['field']}>
          <span>How many of {mostAmount}</span>
          <NumberInput label="How many" value={amount()} least={1} most={mostAmount} onChange={sale.setAmount} />
        </div>
      </fieldset>
      <MarketHistory furniture={props.stack.top} controls={props.controls} />
      <Well>
        <SaleTerms {...sale} />
      </Well>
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
