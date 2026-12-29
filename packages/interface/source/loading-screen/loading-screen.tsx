import { createSignal, Show } from 'solid-js';
import styles from './loading-screen.module.css';

interface LoadingScreenProps {
  readonly title?: string | undefined;
  readonly waitingLines?: readonly string[];
  readonly explanation?: string | undefined;
  readonly hasPhoto?: boolean;
  readonly logoutUrl?: string | undefined;
}

export const LoadingScreen = (props: LoadingScreenProps) => {
  const [line, setLine] = createSignal(0);
  const waitingLine = () => {
    const lines = props.waitingLines ?? [];
    return lines[line() % lines.length];
  };
  return (
    <main class={styles['screen']} aria-label={props.title ?? 'Loading the hotel'}>
      <Show when={props.hasPhoto}>
        <div class={styles['photo']} />
      </Show>
      <h1 class={styles['title']}>{props.title ?? waitingLine()}</h1>
      <div class={styles['bar']} onAnimationIteration={() => setLine((shown) => shown + 1)} />
      <Show when={props.explanation}>
        <p class={styles['explanation']}>{props.explanation}</p>
        <Show when={props.logoutUrl}>
          <a class={styles['back']} href={props.logoutUrl}>
            Back to the website
          </a>
        </Show>
      </Show>
    </main>
  );
};
