import type { Element as SolidElement } from 'solid-js';
import { Show } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import buttonStyles from './forum-buttons.module.css';
import styles from './forum-view.module.css';
import { PageButtons } from './page-buttons.tsx';

interface ForumViewProps {
  readonly heading: string;
  readonly leaveTitle: string;
  readonly writeTitle?: string;
  readonly canWrite?: boolean;
  readonly status: SolidElement;
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly children: SolidElement;
  readonly onLeave: () => void;
  readonly onWrite?: () => void;
  readonly onTurn: (pageNumber: number) => void;
}

export const ForumView = (props: ForumViewProps) => (
  <>
    <h3 class={styles['heading']}>{props.heading}</h3>
    <div class={styles['list']}>{props.children}</div>
    <footer class={styles['footer']}>
      <span class={[buttonStyles['looks'], styles['command']]}>
        <LookButton look="thick" onPress={() => props.onLeave()}>
          {props.leaveTitle}
        </LookButton>
      </span>
      <Show when={props.writeTitle}>
        {(title) => (
          <span class={[buttonStyles['looks'], styles['command'], styles['write']]}>
            <LookButton look="thick" isMainAction isDisabled={!props.canWrite} onPress={() => props.onWrite?.()}>
              {title()}
            </LookButton>
          </span>
        )}
      </Show>
      <div class={styles['pages']}>
        <PageButtons pageNumber={props.pageNumber} pageCount={props.pageCount} onTurn={props.onTurn} />
      </div>
      <output class={styles['status']}>{props.status}</output>
    </footer>
  </>
);
