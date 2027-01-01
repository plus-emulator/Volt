import { For, Loading, Show } from 'solid-js';
import type { ContributedPanel } from '../contributions.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import styles from './contributed-panels.module.css';

interface ContributedPanelsProps {
  readonly panels: readonly ContributedPanel[];
}

const describeRules = (width: number | undefined): WindowRules =>
  width === undefined ? { place: 'center' } : { place: 'center', size: [width, 'auto'] };

export const ContributedPanels = (props: ContributedPanelsProps) => (
  <For each={props.panels}>
    {({ component: Content, isOpen, onClose, title, width }) => (
      <Show when={isOpen()}>
        <Panel title={title()} rules={describeRules(width)} onClose={onClose}>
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
