import { createMemo } from 'solid-js';
import type { HabboPageControls } from '../habbo-page-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { Panel } from '../panel/panel.tsx';
import { readPlainText } from '../read-plain-text.ts';
import styles from './habbo-page-panel.module.css';

interface HabboPagePanelProps {
  readonly controls: HabboPageControls;
  readonly path: string;
  readonly onClose: () => void;
}

const MISSING_PAGE = { title: 'Page', markup: 'This page could not be loaded.' };

export const HabboPagePanel = (props: HabboPagePanelProps) => {
  const page = createMemo(async () => (await props.controls.loadPage(props.path)) ?? MISSING_PAGE);
  return (
    <Panel title={readPlainText(page().title)} frame="light" onClose={props.onClose}>
      <p class={styles['page']}>
        <LinkedText markup={page().markup} links={props.controls.links} />
      </p>
    </Panel>
  );
};
