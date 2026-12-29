import { Show } from 'solid-js';
import styles from './loading-screen.module.css';

interface LoadingScreenProps {
  readonly title: string;
  readonly explanation?: string | undefined;
  readonly logoutUrl?: string | undefined;
}

export const LoadingScreen = (props: LoadingScreenProps) => (
  <main class={styles['screen']}>
    <h1 class={styles['title']}>{props.title}</h1>
    <Show when={props.explanation} fallback={<div class={styles['bar']} role="presentation" />}>
      {(explanation) => <p class={styles['explanation']}>{explanation()}</p>}
    </Show>
    <Show when={props.explanation && props.logoutUrl}>
      {(logoutUrl) => (
        <a class={styles['back']} href={logoutUrl()}>
          Back to the website
        </a>
      )}
    </Show>
  </main>
);
