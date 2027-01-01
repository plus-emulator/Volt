import { createMemo, For, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { readPlainText } from '../read-plain-text.ts';
import styles from './habbo-page-panel.module.css';
import { readPageBlocks } from './read-page-blocks.ts';

interface HabboPagePanelProps {
  readonly controls: Pick<HotelControls, 'habboPages' | 'links'>;
  readonly path: string;
  readonly onClose: () => void;
}

const MISSING_PAGE = { title: 'Page', markup: 'This page could not be loaded.' };

const PAGE_RULES: WindowRules = { size: [420, 400], margins: [30, 1, 1], resize: { width: [300], height: [300] } };

export const HabboPagePanel = (props: HabboPagePanelProps) => {
  const page = createMemo(async () => (await props.controls.habboPages.loadPage(props.path)) ?? MISSING_PAGE);
  return (
    <Panel title={readPlainText(page().title)} frame="light" rules={PAGE_RULES} onClose={props.onClose}>
      <Show when={page()} keyed>
        {(shown) => (
          <div class={styles['page']}>
            <For each={readPageBlocks(shown.markup)}>
              {({ kind, markup }) => (
                <div class={styles[kind]}>
                  <LinkedText markup={markup} links={props.controls.links} hasStyles />
                </div>
              )}
            </For>
          </div>
        )}
      </Show>
    </Panel>
  );
};
