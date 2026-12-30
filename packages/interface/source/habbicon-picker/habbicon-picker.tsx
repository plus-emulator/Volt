import type { Habbicons } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './habbicon-picker.module.css';
import { HabbiconSections } from './habbicon-sections.tsx';
import { listHabbiconRows } from './list-habbicon-rows.ts';

interface HabbiconPickerProps {
  readonly controls: HabbiconControls;
  readonly onChoose: (habbiconId: number) => void;
  readonly onClose: () => void;
}

const describeNothing = ({ sets }: Habbicons): string => (sets ? 'No habbicons here yet.' : 'Loading your habbicons…');

export const HabbiconPicker = (props: HabbiconPickerProps) => {
  const { commands, habbicons, loadTitles, openCollection } = props.controls;
  const emptyText = followSource(habbicons, describeNothing);
  const sets = followSource(habbicons, (source) => source.sets);
  const recentIds = followSource(habbicons, (source) => source.recentIds);
  const titles = createMemo(loadTitles);
  const [query, setQuery] = createSignal('');
  const findTitle = (code: string): string => titles().get(code) ?? code;
  const rows = createMemo(() =>
    listHabbiconRows({ sets: sets(), recentIds: recentIds() }, findTitle, query().trim().toLowerCase()),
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
        <TextField type="search" label="Search" longestText={24} text={query()} onInput={setQuery} />
        <PushButton onPress={browse}>Get more</PushButton>
      </div>
      <Show when={rows().length > 0} fallback={<p class={styles['nothing']}>{emptyText()}</p>}>
        <HabbiconSections rows={rows()} findTitle={findTitle} onChoose={choose} />
      </Show>
    </div>
  );
};
