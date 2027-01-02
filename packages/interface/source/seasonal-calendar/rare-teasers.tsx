import { For, Show } from 'solid-js';
import type { RareTeaser } from '../campaign-controls.ts';
import type { CampaignTexts } from '../campaign-texts.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { LinkControls } from '../link-controls.ts';
import styles from './seasonal-calendar.module.css';

interface RareTeasersProps {
  readonly teasers: readonly RareTeaser[];
  readonly today: number;
  readonly texts: CampaignTexts;
  readonly links: LinkControls;
  readonly locatePicture: (name: string) => string;
}

export const RareTeasers = (props: RareTeasersProps) => {
  const describeNext = (): string => {
    const next = props.teasers.find(({ day }) => day > props.today);
    return next ? props.texts.read('quests.seasonalcalendar.rareteaser.info', { days: next.day - props.today }) : '';
  };
  return (
    <Show when={props.teasers.length > 0}>
      <section class={styles['teasers']}>
        <strong>{props.texts.read('quests.seasonalcalendar.rareteaser.header')}</strong>
        <div class={styles['rares']}>
          <For each={props.teasers}>
            {(teaser) => (
              <button
                class={styles['rare']}
                type="button"
                disabled={teaser.day > props.today}
                aria-label={props.texts.read('quests.seasonalcalendar.promo.buy')}
                onClick={() => props.links.follow(`catalog/open/${teaser.shopPage}`)}
              >
                <Show when={teaser.day <= props.today}>
                  <HotelPicture url={props.locatePicture(teaser.pictureName)} />
                </Show>
              </button>
            )}
          </For>
        </div>
        <span>{describeNext()}</span>
      </section>
    </Show>
  );
};
