import { Portal } from '@solidjs/web';
import type { OwnMarketOffer } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { OFFER_ROW_HEIGHT } from './market-offers.tsx';
import { createTakingBack, type TakingBack } from './create-taking-back.ts';
import { OwnOfferFilters } from './own-offer-filters.tsx';
import { OwnOfferRow } from './own-offer-row.tsx';
import styles from './own-offers.module.css';

interface OwnOffersPageProps {
  readonly controls: Pick<HotelControls, 'building' | 'marketplace'>;
}

interface RefusalCardProps {
  readonly text: WindowTextKey;
  readonly onClose: () => void;
}

const RefusalCard = (props: RefusalCardProps) => {
  const readText = useWindowTexts();
  return (
    <Portal>
      <ModalCard
        look="alert"
        title={readText('catalog.marketplace.operation_failed.topic')}
        text={readText(props.text)}
        onClose={props.onClose}
      >
        {(close) => <PushButton onPress={close}>{readText('generic.ok')}</PushButton>}
      </ModalCard>
    </Portal>
  );
};

interface RecallAllProps {
  readonly openIds: readonly number[];
  readonly takingBack: TakingBack;
}

const RecallAll = (props: RecallAllProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <span class={styles['recall']}>
        <PushButton isDisabled={props.openIds.length === 0 || props.takingBack.isBusy()} onPress={props.takingBack.ask}>
          {readText('shop.marketplace.recall.all.button')}
        </PushButton>
      </span>
      <Show when={props.takingBack.isAsking()}>
        <ConfirmationCard
          question={readText('shop.marketplace.recall.all.button')}
          consequence={readText('shop.marketplace.recall.all.items')}
          confirmTitle={readText('generic.ok')}
          onConfirm={() => props.takingBack.takeBackAll(props.openIds)}
          onClose={props.takingBack.stopAsking}
        />
      </Show>
    </>
  );
};

export const OwnOffersPage = (props: OwnOffersPageProps) => {
  const { loadDescriber, loadDescriptions } = props.controls.building;
  const { commands, marketplace } = props.controls.marketplace;
  const readText = useWindowTexts();
  const describer = createMemo(() => loadDescriber());
  const descriptions = createMemo(() => loadDescriptions());
  const offers = followSource(marketplace, ({ ownOffers }) => ownOffers);
  const [status, setStatus] = createSignal<OwnMarketOffer['status']>('open');
  const [query, setQuery] = createSignal('');
  const takingBack = createTakingBack(props.controls.marketplace);
  const hasQuery = ({ furniture }: OwnMarketOffer): boolean =>
    `${describer()(furniture).title} ${descriptions()(furniture)}`.toLowerCase().includes(query());
  const shown = createMemo(() => (offers() ?? []).filter((offer) => offer.status === status() && hasQuery(offer)));
  const openIds = createMemo(() => (offers() ?? []).filter((offer) => offer.status === 'open').map(({ id }) => id));
  const count = () => {
    if (!offers()) return readText('catalog.marketplace.searching');
    const found = shown().length;
    return found > 0
      ? readText('catalog.marketplace.items_found', { count: found })
      : readText('catalog.marketplace.no_items');
  };
  onSettled(commands.requestOwn);
  return (
    <div class={styles['ownOffers']}>
      <p class={styles['info']}>{readText('catalog.marketplace.own_info')}</p>
      <OwnOfferFilters status={status()} onStatus={setStatus} onSearch={setQuery} />
      <div class={styles['list']}>
        <VirtualGrid entries={shown()} cellHeight={OFFER_ROW_HEIGHT}>
          {(offer) => (
            <OwnOfferRow
              offer={offer()}
              describe={describer()}
              findText={descriptions()}
              isPending={takingBack.isPending(offer().id)}
              onTakeBack={(offerId) => takingBack.takeBack([offerId])}
            />
          )}
        </VirtualGrid>
      </div>
      <span class={styles['count']}>{count()}</span>
      <Show when={status() === 'open'}>
        <RecallAll openIds={openIds()} takingBack={takingBack} />
      </Show>
      <Show when={takingBack.refusal()}>
        {(text) => <RefusalCard text={text()} onClose={takingBack.stopRefusal} />}
      </Show>
    </div>
  );
};
