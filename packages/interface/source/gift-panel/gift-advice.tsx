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
      <ArtIcon name={props.isFromStaff ? 'gift-trusted' : 'gift-warning'} title="" />
      <span>
        {text(props.isFromStaff ? 'gift.trusted.banner.text' : 'gift.untrusted.banner.text', {
          name: props.senderName,
        })}
      </span>
    </p>
  );
};
