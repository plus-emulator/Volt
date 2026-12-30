import { PushButton } from '../push-button/push-button.tsx';
import styles from './banner-window.module.css';

interface BannerHeaderProps {
  readonly title: string;
  readonly text: string;
}

export const BannerHeader = (props: BannerHeaderProps) => (
  <header class={styles['banner']}>
    <h3>{props.title}</h3>
    <p>{props.text}</p>
  </header>
);

interface BannerChoiceProps {
  readonly consent: string;
  readonly onCancel: () => void;
  readonly onConsent: () => void;
}

export const BannerChoice = (props: BannerChoiceProps) => (
  <footer class={styles['choice']}>
    <button class={styles['cancel']} type="button" onClick={() => props.onCancel()}>
      Cancel
    </button>
    <PushButton isMainAction onPress={props.onConsent}>
      {props.consent}
    </PushButton>
  </footer>
);
