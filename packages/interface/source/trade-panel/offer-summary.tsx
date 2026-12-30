import type { TradeSide } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './offer-summary.module.css';

interface OfferSummaryProps {
  readonly side: TradeSide;
  readonly isLocked: boolean;
}

export const OfferSummary = (props: OfferSummaryProps) => {
  const readText = useWindowTexts();
  return (
    <p class={styles['summary']}>
      <span class={styles['lock']}>
        <ArtIcon name={props.isLocked ? 'offer-locked' : 'offer-open'} title={props.isLocked ? 'Accepted' : ''} />
      </span>
      <span>{readText('inventory.trading.info.itemcount', { value: props.side.furniture.length })}</span>
      <span>{readText('inventory.trading.info.creditvalue', { value: props.side.credits })}</span>
    </p>
  );
};
