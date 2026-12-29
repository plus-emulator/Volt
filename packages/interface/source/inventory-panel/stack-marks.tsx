import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import styles from './stack-marks.module.css';

interface StackMarksProps {
  readonly stack: FurnitureStack;
}

const USES = [
  { name: 'trade', title: 'Tradable', missingTitle: 'Not tradable', permission: 'canTrade' },
  { name: 'recycle', title: 'Recyclable', missingTitle: 'Not recyclable', permission: 'canRecycle' },
] as const;

export const StackMarks = (props: StackMarksProps) => (
  <For each={USES.filter(({ permission }) => props.stack.top[permission] !== undefined)}>
    {({ missingTitle, name, permission, title }) => {
      const count = () => props.stack.furniture.filter((furniture) => furniture[permission]).length;
      return (
        <Show
          when={count()}
          fallback={
            <span title={missingTitle}>
              <ArtIcon name={`cannot-${name}`} title={missingTitle} />
            </span>
          }
        >
          <span title={`${count()} ${title.toLowerCase()}`}>
            <ArtIcon name={`can-${name}`} title={title} />
            <span class={styles['count']} data-use={name}>
              {count()}
            </span>
          </span>
        </Show>
      );
    }}
  </For>
);
