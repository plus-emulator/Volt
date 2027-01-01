import type { Price, RentQuestion } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { findPointsName } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { paintFurniture } from '../paint-furniture.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { ShortageCard } from '../purchase/shortage-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './rent-question-panel.module.css';

interface RentQuestionPanelProps {
  readonly question: RentQuestion;
  readonly controls: Pick<HotelControls, 'building' | 'contents' | 'links' | 'locateImage' | 'purse' | 'rentals'>;
}

const QUESTION_RULES: WindowRules = { size: [370, 300], place: 'center' };

const useFurniture = (props: RentQuestionPanelProps) => {
  const find = createMemo(() => props.controls.contents.loadFurnitureFinder());
  const describe = createMemo(() => props.controls.building.loadDescriber());
  return () => {
    const furniture = find()(props.question.className);
    return furniture && { ...furniture, title: describe()(furniture).title };
  };
};

const followShortage = (props: RentQuestionPanelProps) => {
  const price = followSource(props.controls.rentals.rentals, (rentals) => rentals.price);
  const shortCurrency = createMemo(() => {
    const offered = price();
    const shortage = offered && props.controls.purse.findShortage(offered);
    if (!offered || !shortage) return '';
    return shortage === 'credits' ? shortage : findPointsName(offered.pointsType);
  });
  return { price, shortCurrency };
};

const RentedFurniture = (props: RentQuestionPanelProps & { readonly price: Price | undefined }) => {
  const readText = useWindowTexts();
  const furniture = useFurniture(props);
  return (
    <>
      <span class={styles['picture']}>
        <Loading>
          <Show when={furniture()}>
            {(shown) => (
              <LoadedImage
                source={shown()}
                load={({ kind, typeId }) =>
                  paintFurniture(props.controls.building.loadFurniturePainter, { kind, typeId, state: '' })
                }
              />
            )}
          </Show>
        </Loading>
      </span>
      <div class={styles['terms']}>
        <Show when={!props.question.isBuyout}>
          <p>{readText('rent.confirmation.rental.description')}</p>
        </Show>
        <strong>
          <Loading>{furniture()?.title}</Loading>
        </strong>
        <Show when={props.price}>
          {(price) => (
            <p class={styles['cost']}>
              {readText('catalog.purchase.confirmation.dialog.cost')}{' '}
              <PriceTag price={price()} locateImage={props.controls.locateImage} />
            </p>
          )}
        </Show>
      </div>
    </>
  );
};

export const RentQuestionPanel = (props: RentQuestionPanelProps) => {
  const readText = useWindowTexts();
  const { accept, dismiss } = props.controls.rentals.commands;
  const { price, shortCurrency } = followShortage(props);
  return (
    <Show
      when={!shortCurrency()}
      fallback={<ShortageCard purchase={{ shortCurrency, dismissShortage: dismiss }} links={props.controls.links} />}
    >
      <Panel
        title={readText(`rent.confirmation.title.${props.question.isBuyout ? 'buyout' : 'extend'}`)}
        rules={QUESTION_RULES}
        onClose={dismiss}
      >
        <div class={styles['question']}>
          <RentedFurniture {...props} price={price()} />
          <div class={styles['answers']}>
            <LookButton look="thick" onPress={dismiss}>
              {readText('generic.cancel')}
            </LookButton>
            <LookButton look="thick" isMainAction isDisabled={!price()} onPress={() => accept(props.question)}>
              {readText(props.question.isBuyout ? 'catalog.purchase_confirmation.buy' : 'generic.ok')}
            </LookButton>
          </div>
        </div>
      </Panel>
    </Show>
  );
};
