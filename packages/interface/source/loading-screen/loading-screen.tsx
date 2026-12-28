import styles from './loading-screen.module.css';

interface LoadingScreenProps {
  readonly message: string;
}

export const LoadingScreen = (props: LoadingScreenProps) => (
  <main class={styles['screen']}>
    <output>{props.message}</output>
  </main>
);
