import { countReady } from '@volt/world';
import { createMemo, For, onSettled } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';
import type { ProgressName } from '../panel-names.ts';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import menuStyles from '../icon-menu/icon-menu.module.css';
import { loadPanelArt } from '../panel-art.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { listMenuEntries } from './list-menu-entries.ts';
import styles from './progress-menu.module.css';

interface ProgressMenuProps {
  readonly controls: ProgressControls;
  readonly onOpenSection: (name: ProgressName, section?: string) => void;
  readonly onClose: () => void;
}

const TOOLBAR_BUTTON = '[data-label]';

export const ProgressMenu = (props: ProgressMenuProps) => {
  loadPanelArt('progress-menu');
  const readText = useWindowTexts();
  const rewardTracks = followSource(props.controls.progress, (progress) => progress.rewardTracks);
  const readyTaskCount = followSource(props.controls.progress, (progress) => countReady(progress).dailyTasks);
  const entries = createMemo(() => listMenuEntries(rewardTracks(), readyTaskCount(), props.controls));
  let menu: HTMLDivElement | undefined;
  onSettled(() => {
    let closing: ReturnType<typeof setTimeout> | undefined;
    const closeAfterPress = ({ target }: Event): void => {
      if (target instanceof Element && target.closest(TOOLBAR_BUTTON)) closing = setTimeout(props.onClose);
    };
    menu?.showPopover();
    document.addEventListener('click', closeAfterPress, { capture: true });
    return () => {
      document.removeEventListener('click', closeAfterPress, { capture: true });
      clearTimeout(closing);
    };
  });
  return (
    <div
      ref={(element) => {
        menu = element;
      }}
      class={[menuStyles['menu'], styles['menu']]}
      data-part="small-panel"
      popover="manual"
    >
      <For each={entries()} keyed={({ title }) => title}>
        {(entry) => (
          <IconChoice
            icon={
              <span class={styles['icon']} data-icon={entry().icon}>
                <ArtIcon name={entry().icon} title="" />
              </span>
            }
            title={readText(entry().title)}
            onPress={() => {
              props.onClose();
              props.onOpenSection(entry().window, entry().trackId);
            }}
          >
            <CountBadge count={entry().count} label="rewards to claim" />
          </IconChoice>
        )}
      </For>
    </div>
  );
};
