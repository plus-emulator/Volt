import { type Element as SolidElement, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './booklet.module.css';

interface BookletMarksProps {
  readonly pages: readonly number[];
  readonly position: number;
  readonly children: SolidElement;
}

export const BookletMarks = (props: BookletMarksProps) => (
  <div class={styles['marks']}>
    <For each={props.pages}>
      {(_page, index) => <ArtIcon name={index() === props.position ? 'help-page-shown' : 'help-page'} title="" />}
    </For>
    <span class={styles['mark']}>{props.children}</span>
  </div>
);
