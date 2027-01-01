import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './photo-checkout.module.css';

interface PhotoPriceProps {
  readonly credits?: number;
  readonly duckets: number;
}

export const PhotoPrice = (props: PhotoPriceProps) => {
  loadPanelArt('reward-pictures');
  const readText = useWindowTexts();
  return (
    <span class={styles['price']}>
      {readText('catalog.purchase.confirmation.dialog.cost')}
      <Show when={props.credits !== undefined}>
        <strong>{props.credits}</strong>
        <ArtIcon name="reward-credits" title={readText('tooltip.credits')} />
      </Show>
      <Show when={props.credits === undefined || props.duckets > 0}>
        <strong>{props.duckets}</strong>
        <ArtIcon name="reward-duckets" title={readText('tooltip.duckets')} />
      </Show>
    </span>
  );
};
