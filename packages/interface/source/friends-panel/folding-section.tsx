import type { Friends } from '@volt/world';
import { type Element as SolidElement, Show, untrack } from 'solid-js';
import { isUprightPhone } from '../is-phone.ts';
import styles from './folding-section.module.css';
import type { FriendsSection } from './friends-section.ts';
import { createSectionTitle } from './section-title.ts';

interface FoldingSectionProps {
  readonly name: FriendsSection;
  readonly friends: Friends;
  readonly openSection: FriendsSection | undefined;
  readonly hasArrivals?: boolean;
  readonly children: SolidElement;
  readonly onOpen: (section: FriendsSection | undefined) => void;
}

export const FoldingSection = (props: FoldingSectionProps) => {
  const { tip, title } = untrack(() => createSectionTitle(props.friends, props.name));
  const isOpen = () => props.openSection === props.name;
  return (
    <>
      <Show when={!isUprightPhone()}>
        <button
          class={[styles['header'], styles[props.name], props.hasArrivals && styles['arrived']]}
          data-part="folding-header"
          type="button"
          title={tip()}
          aria-expanded={isOpen() ? 'true' : 'false'}
          onClick={() => props.onOpen(isOpen() ? undefined : props.name)}
        >
          {title()}
        </button>
      </Show>
      <Show when={isOpen()}>
        <div class={styles['body']}>{props.children}</div>
      </Show>
    </>
  );
};
