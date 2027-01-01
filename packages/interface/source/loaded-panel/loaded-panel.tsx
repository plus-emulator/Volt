import { type Accessor, type Element as SolidElement, Errored, Loading, onSettled, Show, useContext } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { AskForTexts } from '../window-text-provider.tsx';
import styles from './loaded-panel.module.css';

interface LoadedPanelProps<Shown> {
  readonly when: Shown | undefined | null | false;
  readonly isKeyed?: boolean;
  readonly children: ShownChildren<Shown>;
}

type ShownChildren<Shown> = SolidElement | ((shown: Accessor<NonNullable<Shown>>) => SolidElement);

const showChildren = <Shown,>(children: ShownChildren<Shown>, shown: Accessor<NonNullable<Shown>>): SolidElement =>
  typeof children === 'function' ? children(shown) : children;

export const LoadedPanel = <Shown,>(props: LoadedPanelProps<Shown>) => {
  const askForTexts = useContext(AskForTexts);
  const load = (shown: Accessor<NonNullable<Shown>>) => {
    onSettled(askForTexts);
    return (
      <Errored
        fallback={(error, retry) => {
          reportError(error());
          return (
            <p class={styles['failure']} role="alert">
              This part of the hotel could not be loaded. If that keeps happening, open the hotel from the website
              again.
              <PushButton onPress={retry}>Try again</PushButton>
            </p>
          );
        }}
      >
        <Loading>{showChildren(props.children, shown)}</Loading>
      </Errored>
    );
  };
  return (
    <Show when={props.isKeyed} fallback={<Show when={props.when}>{load}</Show>}>
      <Show when={props.when} keyed>
        {(shown) => load(() => shown)}
      </Show>
    </Show>
  );
};
