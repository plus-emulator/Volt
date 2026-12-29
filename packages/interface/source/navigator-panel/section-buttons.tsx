import type { RoomSection } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import styles from './section-buttons.module.css';

interface SectionButtonProps {
  readonly icon: string;
  readonly sign: string;
  readonly label: string;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

const SectionButton = (props: SectionButtonProps) => (
  <button
    class={styles['button']}
    type="button"
    title={props.label}
    aria-label={props.label}
    disabled={props.isDisabled}
    onClick={() => props.onPress()}
  >
    <ArtIcon name={props.icon} title={props.sign} />
  </button>
);

interface SectionButtonsProps {
  readonly section: RoomSection;
  readonly isFolded: boolean;
  readonly controls: NavigatorControls;
}

export const SectionButtons = (props: SectionButtonsProps) => {
  const { choices, navigator } = props.controls;
  const search = followSource(navigator, (source) => source.search);
  const savedSearches = followSource(navigator, (source) => source.savedSearches);
  const isSaved = () =>
    savedSearches().some(({ category, query }) => category === props.section.code && query === search().query);
  const showPictures = (hasPictures: boolean): void => choices.showPictures(props.section.code, hasPictures);
  return (
    <div class={styles['buttons']}>
      <Show when={!props.isFolded}>
        <Show
          when={props.section.hasPictures}
          fallback={
            <SectionButton
              icon="show-pictures"
              sign="▦"
              label="Show rooms as tiles"
              onPress={() => showPictures(true)}
            />
          }
        >
          <SectionButton icon="show-list" sign="☰" label="Show rooms as a list" onPress={() => showPictures(false)} />
        </Show>
      </Show>
      <Switch>
        <Match when={props.section.extent === 'shortened'}>
          <SectionButton
            icon="more-rooms"
            sign="»"
            label="Show more rooms"
            onPress={() => navigator.expandSection(props.section.code)}
          />
        </Match>
        <Match when={props.section.extent === 'expanded'}>
          <SectionButton icon="fewer-rooms" sign="‹" label="Back" onPress={navigator.leaveSection} />
        </Match>
      </Switch>
      <Show when={search().category !== 'official_view'}>
        <SectionButton
          icon="save-search"
          sign="★"
          label="Add to saved searches"
          isDisabled={isSaved()}
          onPress={() => choices.saveSearch({ category: props.section.code, query: search().query })}
        />
      </Show>
    </div>
  );
};
