import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './habbicon-picker.module.css';
import { HabbiconSections } from './habbicon-sections.tsx';
import { listHabbiconRows } from './list-habbicon-rows.ts';

interface HabbiconPickerProps {
  readonly controls: HabbiconControls;
  readonly onChoose: (habbiconId: number) => void;
  readonly onClose: () => void;
}

export const HabbiconPicker = (props: HabbiconPickerProps) => {
  loadPanelArt('people');
  const { commands, habbicons, loadTitles, openCollection } = props.controls;
  const readText = useWindowTexts();
  const isLoaded = followSource(habbicons, (source) => source.sets !== undefined);
  const emptyText = () => (isLoaded() ? readText('habbicons.no_habbicons') : 'Loading your habbicons…');
  const sets = followSource(habbicons, (source) => source.sets);
  const recentIds = followSource(habbicons, (source) => source.recentIds);
  const titles = createMemo(loadTitles);
  const [query, setQuery] = createSignal('');
  const findTitle = (code: string): string => titles().get(code) ?? code;
  const rows = createMemo(() =>
    listHabbiconRows({ sets: sets(), recentIds: recentIds() }, { findTitle, readText }, query().trim().toLowerCase()),
  );
  const choose = (habbiconId: number, isKeptOpen: boolean): void => {
    props.onChoose(habbiconId);
    if (!isKeptOpen) props.onClose();
  };
  const browse = (): void => {
    openCollection();
    props.onClose();
  };
  onSettled(() => {
    if (!habbicons.sets) commands.request();
  });
  return (
    <div class={styles['picker']}>
      <div class={styles['commands']}>
        <TextField
          type="search"
          label={readText('generic.search')}
          longestText={24}
          text={query()}
          onInput={setQuery}
        />
        <LookButton look="night" onPress={browse}>
          {readText('habbicons.hud.get_more')}
        </LookButton>
      </div>
      <Show when={rows().length > 0} fallback={<p class={styles['nothing']}>{emptyText()}</p>}>
        <HabbiconSections rows={rows()} findTitle={findTitle} onChoose={choose} />
      </Show>
    </div>
  );
};
