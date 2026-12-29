import { type PluginApi, PushButton } from '@volt/plugin-api';
import styles from './tier-pages.module.css';

interface TierPagesProps {
  readonly scroller: Element | undefined;
  readonly hotel: PluginApi;
}

const PAGE_SHARE = 0.8;

export const TierPages = (props: TierPagesProps) => {
  const turnPage = (direction: number): void => {
    const width = props.scroller?.clientWidth ?? 0;
    props.scroller?.scrollBy({ left: direction * PAGE_SHARE * width, behavior: 'smooth' });
  };
  return (
    <div class={styles['pages']}>
      <PushButton label={props.hotel.text('earlier')} onPress={() => turnPage(-1)}>
        ‹
      </PushButton>
      <PushButton label={props.hotel.text('later')} onPress={() => turnPage(1)}>
        ›
      </PushButton>
    </div>
  );
};
