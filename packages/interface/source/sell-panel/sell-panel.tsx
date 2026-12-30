import type { MarketplaceRules } from '@volt/world';
import { createMemo, onSettled, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { followSource } from '../follow-source.ts';
import { MarketHistory } from '../marketplace/market-history.tsx';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { Well } from '../well/well.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createSale } from './create-sale.ts';
import { SaleFields } from './sale-fields.tsx';
import { SaleTerms } from './sale-terms.tsx';
import styles from './sell-panel.module.css';

interface SellPanelProps {
  readonly stack: FurnitureStack;
  readonly controls: MarketplaceControls;
  readonly onClose: () => void;
}

interface SaleFormProps extends SellPanelProps {
  readonly rules: MarketplaceRules;
}

const HOURS_PER_DAY = 24;

const SaleForm = (props: SaleFormProps) => {
  const readText = useWindowTexts();
  const sale = createSale({ ...props, readText });
  const { confirmation } = sale;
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
      <p>
        {readText('inventory.marketplace.make_offer.expiration_info_days', {
          days: props.rules.offerHours / HOURS_PER_DAY,
        })}
      </p>
      <SaleFields sale={sale} rules={props.rules} />
      <MarketHistory furniture={props.stack.top} controls={props.controls} />
      <Well>
        <SaleTerms {...sale} title={description().title} />
      </Well>
      <output>{sale.notice()}</output>
      <ButtonRow>
        <ConfirmationButtons
          title={readText('inventory.marketplace.make_offer.post')}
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
  const readText = useWindowTexts();
  const { commands, marketplace } = props.controls;
  const rules = followSource(marketplace, (source) => source.rules);
  onSettled(commands.requestRules);
  return (
    <Panel title={readText('inventory.marketplace.make_offer.title')} onClose={props.onClose}>
      <PanelBody>
        <Show when={rules()} fallback={readText('generic.loading')}>
          {(loadedRules) => (
            <Show when={loadedRules().isOpen} fallback={readText('inventory.marketplace.result.3')}>
              <SaleForm {...props} rules={loadedRules()} />
            </Show>
          )}
        </Show>
      </PanelBody>
    </Panel>
  );
};
