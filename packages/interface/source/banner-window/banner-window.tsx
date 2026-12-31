import { type Element as SolidElement, Show } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './banner-window.module.css';

interface BannerHeaderProps {
  readonly picture?: SolidElement;
  readonly title: string;
  readonly text: string;
}

export const BannerHeader = (props: BannerHeaderProps) => (
  <header class={styles['banner']}>
    <Show when={props.picture}>
      <span class={styles['picture']}>{props.picture}</span>
    </Show>
    <h3>{props.title}</h3>
    <p>{props.text}</p>
  </header>
);

interface BannerChoiceProps {
  readonly consent: string;
  readonly onCancel: () => void;
  readonly onConsent: () => void;
}

export const BannerChoice = (props: BannerChoiceProps) => {
  const text = useWindowTexts();
  return (
    <footer class={styles['choice']}>
      <button class={styles['cancel']} type="button" onClick={() => props.onCancel()}>
        {text('generic.cancel')}
      </button>
      <LookButton look="thick" isMainAction onPress={props.onConsent}>
        {props.consent}
      </LookButton>
    </footer>
  );
};
