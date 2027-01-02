import { Portal } from '@solidjs/web';
import type { MarketplaceRules } from '@volt/world';
import { createMemo, onSettled, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import { FurnitureFront } from '../furniture-front/furniture-front.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { LimitedPlaque } from '../limited-plaque/limited-plaque.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { Panel } from '../panel/panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { HOURS_PER_DAY } from '../write-duration.ts';
import { createSale, type Sale } from './create-sale.ts';
import { SaleFields } from './sale-fields.tsx';
import { SaleTerms } from './sale-terms.tsx';
import styles from './sell-panel.module.css';

const SELL_RULES: WindowRules = { size: [300, 'auto'], place: 'center', margins: [30, 6, 6] };

interface SellPanelProps {
  readonly stack: FurnitureStack;
  readonly controls: Pick<HotelControls, 'building' | 'marketplace'>;
  readonly onClose: () => void;
}

interface SaleProps extends SellPanelProps {
  readonly rules: MarketplaceRules;
  readonly sale: Sale;
  readonly title: string;
}

const SaleForm = (props: SaleProps) => {
  const readText = useWindowTexts();
  loadPanelArt('etched-field');
  return (
    <div class={styles['form']}>
      <span class={[styles['box'], styles['picture']]}>
        <FurnitureFront furniture={props.stack.top} loadPainter={props.controls.building.loadFurniturePainter} />
      </span>
      <Show when={props.stack.top.limitedEdition}>
        {(edition) => (
          <span class={styles['plaque']}>
            <LimitedPlaque edition={edition()} />
          </span>
        )}
      </Show>
      <h3 class={styles['title']}>{props.title}</h3>
      <p class={styles['expiration']}>
        {readText('inventory.marketplace.make_offer.expiration_info_days', {
          days: props.rules.offerHours / HOURS_PER_DAY,
        })}
      </p>
      <SaleFields sale={props.sale} />
      <SaleTerms
        sale={props.sale}
        rules={props.rules}
        furniture={props.stack.top}
        controls={props.controls.marketplace}
      />
      <div class={styles['buttons']}>
        <PushButton isDisabled={!props.sale.isPriceAllowed()} onPress={() => props.sale.confirmation.ask()}>
          {readText('inventory.marketplace.make_offer.post')}
        </PushButton>
        <PushButton onPress={props.onClose}>{readText('inventory.marketplace.make_offer.cancel')}</PushButton>
      </div>
    </div>
  );
};

const SaleQuestion = (props: SaleProps) => {
  const readText = useWindowTexts();
  const describeOffer = (): string =>
    props.sale.amount() === 1
      ? readText('inventory.marketplace.confirm_offer.info', { furniname: props.title, price: props.sale.proceeds() })
      : readText('inventory.marketplace.confirm_offer.info.multiple', {
          amount: props.sale.amount(),
          furniname: props.title,
          price: props.sale.price(),
          total: props.sale.proceeds() * props.sale.amount(),
        });
  return (
    <ConfirmationCard
      question={readText('inventory.marketplace.confirm_offer.title')}
      consequence={describeOffer()}
      confirmTitle={readText('inventory.marketplace.confirm_offer.ok')}
      onConfirm={props.sale.sell}
      onClose={() => {
        if (props.sale.confirmation.stage() === 'confirming') props.onClose();
      }}
    />
  );
};

const SaleAnswer = (props: SaleProps) => {
  const readText = useWindowTexts();
  return (
    <Portal>
      <ModalCard
        look="alert"
        title={readText(
          props.sale.isAccepted()
            ? 'inventory.marketplace.result.title.success'
            : 'inventory.marketplace.result.title.failure',
        )}
        text={props.sale.isAccepted() ? readText('inventory.marketplace.result.1') : props.sale.confirmation.notice()}
        onClose={props.onClose}
      >
        {(close) => <PushButton onPress={close}>{readText('generic.ok')}</PushButton>}
      </ModalCard>
    </Portal>
  );
};

const SaleSteps = (props: Omit<SaleProps, 'sale' | 'title'>) => {
  const readText = useWindowTexts();
  const sale = createSale({ ...props, readText });
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const title = () => describer()(props.stack.top).title;
  const stage = () => (sale.hasAnswer() ? 'answered' : sale.confirmation.stage());
  return (
    <>
      <Show when={stage() === 'choosing'}>
        <Panel title={readText('inventory.marketplace.make_offer.title')} rules={SELL_RULES} onClose={props.onClose}>
          <SaleForm {...props} sale={sale} title={title()} />
        </Panel>
      </Show>
      <Show when={stage() === 'confirming'}>
        <SaleQuestion {...props} sale={sale} title={title()} />
      </Show>
      <Show when={stage() === 'answered'}>
        <SaleAnswer {...props} sale={sale} title={title()} />
      </Show>
    </>
  );
};

export const SellPanel = (props: SellPanelProps) => {
  const readText = useWindowTexts();
  const { commands, marketplace } = props.controls.marketplace;
  const rules = followSource(marketplace, (source) => source.rules);
  const openRules = createMemo(() => (rules()?.isOpen ? rules() : undefined));
  onSettled(commands.requestRules);
  return (
    <Show
      when={openRules()}
      fallback={
        <Panel title={readText('inventory.marketplace.make_offer.title')} rules={SELL_RULES} onClose={props.onClose}>
          <p class={styles['notice']}>{readText(rules() ? 'inventory.marketplace.result.3' : 'generic.loading')}</p>
        </Panel>
      }
    >
      {(loadedRules) => <SaleSteps {...props} rules={loadedRules()} />}
    </Show>
  );
};
