import type { RoomSection } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './section-buttons.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface SectionButtonLook {
  readonly icon: string;
  readonly sign: string;
  readonly textKey: WindowTextKey;
}

interface SectionButtonProps extends SectionButtonLook {
  readonly onPress: () => void;
}

const SHOW_LIST: SectionButtonLook = { icon: 'show-list', sign: '☰', textKey: 'navigator.tooltip.rows' };
const SHOW_PICTURES: SectionButtonLook = { icon: 'show-pictures', sign: '▦', textKey: 'navigator.tooltip.tiles' };

const SectionButton = (props: SectionButtonProps) => {
  const readText = useWindowTexts();
  return (
    <button
      class={styles['button']}
      type="button"
      title={readText(props.textKey)}
      aria-label={readText(props.textKey)}
      onClick={() => props.onPress()}
    >
      <ArtIcon name={props.icon} title={props.sign} />
    </button>
  );
};

interface SectionButtonsProps {
  readonly section: RoomSection;
  readonly canChooseView: boolean;
  readonly controls: NavigatorControls;
}

export const SectionButtons = (props: SectionButtonsProps) => {
  const { choices, navigator } = props.controls;
  const search = followSource(navigator, (source) => source.search);
  return (
    <div class={styles['buttons']}>
      <Show when={props.canChooseView}>
        <SectionButton
          {...(props.section.hasPictures ? SHOW_LIST : SHOW_PICTURES)}
          onPress={() => choices.showPictures(props.section.code, !props.section.hasPictures)}
        />
      </Show>
      <Switch>
        <Match when={props.section.extent === 'shortened'}>
          <span class={styles['more']}>
            <SectionButton
              icon="more-rooms"
              sign="»"
              textKey="navigator.tooltip.category.show.more"
              onPress={() => navigator.expandSection(props.section.code)}
            />
          </span>
        </Match>
        <Match when={props.section.extent === 'expanded'}>
          <SectionButton icon="fewer-rooms" sign="‹" textKey="navigator.back" onPress={navigator.leaveSection} />
        </Match>
      </Switch>
      <Show when={search().category !== 'official_view'}>
        <span class={styles['save']}>
          <SectionButton
            icon="save-search"
            sign="★"
            textKey="navigator.tooltip.add.saved.search"
            onPress={() => choices.saveSearch({ category: props.section.code, query: search().query })}
          />
        </span>
      </Show>
    </div>
  );
};
