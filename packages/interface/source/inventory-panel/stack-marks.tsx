import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './stack-marks.module.css';

interface StackMarksProps {
  readonly stack: FurnitureStack;
}

const USES = [
  {
    name: 'trade',
    title: 'inventory.furni.preview.tradeable_amount',
    missingTitle: 'inventory.furni.preview.not_tradeable',
    permission: 'canTrade',
  },
  {
    name: 'recycle',
    title: 'inventory.furni.preview.recyclable_amount',
    missingTitle: 'inventory.furni.preview.not_recyclable',
    permission: 'canRecycle',
  },
] as const;

export const StackMarks = (props: StackMarksProps) => {
  loadPanelArt('use-limits');
  const readText = useWindowTexts();
  return (
    <For each={USES.filter(({ permission }) => props.stack.top[permission] !== undefined)}>
      {({ missingTitle, name, permission, title }) => {
        const count = () => props.stack.furniture.filter((furniture) => furniture[permission]).length;
        return (
          <Show
            when={count()}
            fallback={
              <span title={readText(missingTitle)}>
                <ArtIcon name={`cannot-${name}`} title={readText(missingTitle)} />
              </span>
            }
          >
            <span title={readText(title)}>
              <ArtIcon name={`can-${name}`} title={readText(title)} />
              <span class={styles['count']} data-use={name}>
                {count()}
              </span>
            </span>
          </Show>
        );
      }}
    </For>
  );
};
