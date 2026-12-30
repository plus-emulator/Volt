import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './gift-panel.module.css';

interface GiftAdviceProps {
  readonly isFromStaff: boolean;
  readonly senderName: string;
}

export const GiftAdvice = (props: GiftAdviceProps) => {
  const text = useWindowTexts();
  return (
    <p class={styles['advice']} data-from-staff={props.isFromStaff ? '' : undefined}>
      <Show when={!props.isFromStaff}>
        <ArtIcon name="gift-warning" title="" />
      </Show>
      {text(props.isFromStaff ? 'gift.trusted.banner.text' : 'gift.untrusted.banner.text', { name: props.senderName })}
    </p>
  );
};
