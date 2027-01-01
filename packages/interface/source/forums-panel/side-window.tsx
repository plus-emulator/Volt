import { createHelpOpener } from '../help-page-opener.ts';
import type { Element as SolidElement } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { Limits, Place, Size } from '../panel/window-rules.ts';
import { ForumBanner } from './forum-banner.tsx';
import type { OpenForumProps } from './forums-panel-props.ts';
import styles from './side-window.module.css';

interface SideWindowProps extends Pick<OpenForumProps, 'controls' | 'forum'> {
  readonly title: string;
  readonly size: Size;
  readonly resize: { readonly width?: Limits; readonly height: Limits };
  readonly place: Place;
  readonly children: SolidElement;
  readonly onClose: () => void;
}

export const SideWindow = (props: SideWindowProps) => (
  <Panel
    title={props.title}
    rules={{ size: props.size, place: props.place, margins: [33, 0, 3], resize: props.resize, isKeptInside: true }}
    onHelp={createHelpOpener(props.controls, 'forums')}
    onClose={props.onClose}
  >
    <div class={styles['content']}>
      <ForumBanner
        forum={props.forum}
        title={props.forum.name}
        text={props.forum.description}
        onOpen={props.controls.groups.windows.open}
      />
      {props.children}
    </div>
  </Panel>
);
