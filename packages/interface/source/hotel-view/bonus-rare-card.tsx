import type { BonusRare } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bonus-rare-card.module.css';

interface BonusRareCardProps {
  readonly bonusRare: BonusRare;
  readonly controls: Pick<HotelControls, 'hotelNews' | 'links'>;
}

const SHOP_LINK = 'catalog/open';

export const BonusRareCard = (props: BonusRareCardProps) => {
  loadPanelArt('hotel-view');
  const readText = useWindowTexts();
  const description = createMemo(() => props.controls.hotelNews.describeRare(props.bonusRare.className));
  const spentCredits = () => props.bonusRare.credits - props.bonusRare.creditsLeft;
  return (
    <Show when={description()}>
      {(rare) => (
        <section class={styles['card']}>
          <div class={styles['box']}>
            <img class={styles['teaser']} src={rare().iconUrl} alt="" />
            <div class={styles['offer']}>
              <h2 class={styles['title']}>
                {readText('landing.view.bonus.rare.header', {
                  rarename: rare().title,
                  amount: props.bonusRare.credits,
                })}
              </h2>
              <div class={styles['bar']}>
                <progress
                  class={styles['fill']}
                  aria-label="Credits spent for the bonus rare"
                  value={spentCredits()}
                  max={Math.max(1, props.bonusRare.credits)}
                />
                <span class={styles['status']}>
                  {readText('landing.view.bonus.rare.status', {
                    amount: props.bonusRare.creditsLeft,
                    total: props.bonusRare.credits,
                  })}
                </span>
              </div>
            </div>
            <div class={styles['open']}>
              <PushButton onPress={() => props.controls.links.follow(SHOP_LINK)}>
                {readText('landing.view.bonus.rare.open.credits.page')}
              </PushButton>
            </div>
          </div>
        </section>
      )}
    </Show>
  );
};
