import { createMemo, createSignal, onCleanup, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { type HabbiconSetNamer, nameHabbiconSet } from '../group-habbicons.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './habbicon-picker.module.css';
import { HabbiconSearch } from './habbicon-search.tsx';
import { HabbiconSections } from './habbicon-sections.tsx';
import { listHabbiconRows } from './list-habbicon-rows.ts';

interface HabbiconPickerProps {
  readonly controls: Pick<HotelControls, 'habbicons' | 'newThings' | 'openPanel'>;
  readonly onChoose: (habbiconId: number) => void;
  readonly onClose: () => void;
}

export const HabbiconPicker = (props: HabbiconPickerProps) => {
  loadPanelArt('people');
  const { newThings } = props.controls;
  const { commands, habbicons, loadTitles } = props.controls.habbicons;
  const readText = useWindowTexts();
  const isLoaded = followSource(habbicons, (source) => source.sets !== undefined);
  const emptyText = () => readText(isLoaded() ? 'habbicons.no_habbicons' : 'habbicon_book.loading');
  const sets = followSource(habbicons, (source) => source.sets);
  const recentIds = followSource(habbicons, (source) => source.recentIds);
  const titles = createMemo(loadTitles);
  const newIds = followSource(newThings.newThings, (source) => source.findIds('habbicon'));
  const [query, setQuery] = createSignal('');
  let isClosedByChoice = false;
  const findTitle = (code: string): string => titles().get(code) ?? code;
  const nameSet: HabbiconSetNamer = (set) => nameHabbiconSet(titles(), set);
  const rows = createMemo(() =>
    listHabbiconRows(
      { sets: sets(), recentIds: recentIds() },
      { findTitle, nameSet, readText },
      query().trim().toLowerCase(),
    ),
  );
  const choose = (habbiconId: number, isKeptOpen: boolean): void => {
    if (newIds().has(habbiconId)) newThings.commands.markSeen('habbicon', [habbiconId]);
    props.onChoose(habbiconId);
    if (isKeptOpen) return;
    isClosedByChoice = true;
    props.onClose();
  };
  const browse = (): void => {
    props.controls.openPanel('habbicons');
    props.onClose();
  };
  onSettled(() => {
    if (!habbicons.sets) commands.request();
  });
  onCleanup(() => {
    if (!isClosedByChoice) newThings.commands.markSeen('habbicon');
  });
  return (
    <div class={styles['picker']}>
      <HabbiconSearch query={query()} onSearch={setQuery} onBrowse={browse} />
      <Show when={rows().length > 0} fallback={<p class={styles['nothing']}>{emptyText()}</p>}>
        <HabbiconSections rows={rows()} newIds={newIds()} findTitle={findTitle} onChoose={choose} />
      </Show>
    </div>
  );
};
