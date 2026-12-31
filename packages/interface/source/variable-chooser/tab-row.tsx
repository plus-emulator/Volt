import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { CHOOSER_TABS, type ChooserTab } from './chooser-tabs.ts';
import styles from './variable-chooser.module.css';

interface TabRowProps {
  readonly shown: ChooserTab;
  readonly onShow: (tab: ChooserTab) => void;
}

export const TabRow = (props: TabRowProps) => {
  const text = useWiredTexts();
  return (
    <div class={styles['tabs']}>
      <For each={CHOOSER_TABS}>
        {(tab) => (
          <button
            class={styles['tab']}
            type="button"
            title={text(tab.title)}
            aria-label={text(tab.title)}
            aria-pressed={props.shown === tab ? 'true' : 'false'}
            onClick={() => props.onShow(tab)}
          >
            <ArtIcon name={`chooser-${tab.name}`} title="" />
          </button>
        )}
      </For>
    </div>
  );
};
