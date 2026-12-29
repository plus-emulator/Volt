import { FURNITURE_HOLDER, type WiredSubject } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { SubjectNamer } from './create-subject-namer.ts';
import styles from './wired-menu-panel.module.css';

interface UsingBoxesProps {
  readonly boxIds: readonly number[];
  readonly nameSubject: SubjectNamer;
  readonly onInspect: (subject: WiredSubject) => void;
}

export const UsingBoxes = (props: UsingBoxesProps) => {
  const boxes = createMemo(() =>
    props.boxIds.map((objectId): WiredSubject => ({ holder: FURNITURE_HOLDER, objectId })),
  );
  return (
    <Show when={boxes().length > 0}>
      <h4 class={styles['heading']}>Boxes that use it</h4>
      <div class={styles['bar']}>
        <For each={boxes()} keyed={({ objectId }) => objectId}>
          {(box) => <PushButton onPress={() => props.onInspect(box())}>{props.nameSubject(box())}</PushButton>}
        </For>
      </div>
    </Show>
  );
};
