import { type Element as SolidElement, Errored, Loading } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './loaded-panel.module.css';

interface LoadedPanelProps {
  readonly children: SolidElement;
}

export const LoadedPanel = (props: LoadedPanelProps) => (
  <Errored
    fallback={(error, retry) => {
      reportError(error());
      return (
        <p class={styles['failure']} role="alert">
          This part of the hotel could not be loaded. If that keeps happening, open the hotel from the website again.
          <PushButton onPress={retry}>Try again</PushButton>
        </p>
      );
    }}
  >
    <Loading>{props.children}</Loading>
  </Errored>
);
