import { For, Loading, Show } from 'solid-js';
import type { ContributedPanel } from '../contributions.ts';
import { Panel } from '../panel/panel.tsx';
import styles from './contributed-panels.module.css';

interface ContributedPanelsProps {
  readonly panels: readonly ContributedPanel[];
}

export const ContributedPanels = (props: ContributedPanelsProps) => (
  <For each={props.panels}>
    {({ component: Content, isOpen, onClose, title }) => (
      <Show when={isOpen()}>
        <Panel title={title()} onClose={onClose}>
          <div class={styles['content']}>
            <Loading fallback={<p>Loading…</p>}>
              <Content />
            </Loading>
          </div>
        </Panel>
      </Show>
    )}
  </For>
);
