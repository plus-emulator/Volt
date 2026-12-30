import { type Element as SolidElement, Show } from 'solid-js';
import { isPhone } from '../is-phone.ts';
import styles from './folding-section.module.css';
import type { FriendsSection } from './friends-section.ts';

interface FoldingSectionProps {
  readonly name: FriendsSection;
  readonly title: string;
  readonly tip: string;
  readonly openSection: FriendsSection | undefined;
  readonly children: SolidElement;
  readonly onOpen: (section: FriendsSection | undefined) => void;
}

export const FoldingSection = (props: FoldingSectionProps) => {
  const isOpen = () => props.openSection === props.name;
  return (
    <>
      <Show when={!isPhone()}>
        <button
          class={[styles['header'], styles[props.name]]}
          type="button"
          title={props.tip}
          aria-expanded={isOpen() ? 'true' : 'false'}
          onClick={() => props.onOpen(isOpen() ? undefined : props.name)}
        >
          {props.title}
        </button>
      </Show>
      <Show when={isOpen()}>
        <div class={styles['body']}>{props.children}</div>
      </Show>
    </>
  );
};
