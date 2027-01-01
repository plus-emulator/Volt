import { For, Loading, Show } from 'solid-js';
import type { ContributedPanel } from '../contributions.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import styles from './contributed-panels.module.css';

const RULES: WindowRules = { place: 'center', isRefitted: true };

interface ContributedPanelsProps {
  readonly panels: readonly ContributedPanel[];
}

export const ContributedPanels = (props: ContributedPanelsProps) => (
  <For each={props.panels}>
    {({ component: Content, isOpen, onClose, title }) => (
      <Show when={isOpen()}>
        <Panel title={title()} rules={RULES} onClose={onClose}>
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
