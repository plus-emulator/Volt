import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { Habbicon, Habbicons } from '@volt/world';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './habbicon-picker.module.css';
import { listOwnHabbicons } from './list-own-habbicons.ts';

interface HabbiconPickerProps {
  readonly controls: HabbiconControls;
  readonly onChoose: (habbiconId: number) => void;
  readonly onClose: () => void;
}

const CELL_SIZE = 46;

const describeNothing = (habbicons: Habbicons): string => {
  if (!habbicons.sets) return 'Loading your habbicons…';
  return listOwnHabbicons(habbicons).length > 0 ? 'No habbicon has this name.' : 'You have no habbicons yet.';
};

export const HabbiconPicker = (props: HabbiconPickerProps) => {
  const { commands, habbicons, loadImage, loadTitles, openCollection } = props.controls;
  const emptyText = followSource(habbicons, describeNothing);
  const own = followSource(habbicons, listOwnHabbicons);
  const titles = createMemo(loadTitles);
  const [query, setQuery] = createSignal('');
  const findTitle = ({ id }: Habbicon): string => titles().get(String(id)) ?? '';
  const matching = () => {
    const wanted = query().trim().toLowerCase();
    return wanted === '' ? own() : own().filter((habbicon) => findTitle(habbicon).toLowerCase().includes(wanted));
  };
  const choose = (habbiconId: number): void => {
    props.onChoose(habbiconId);
    props.onClose();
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
        <TextField type="search" label="Search" text={query()} onInput={setQuery} />
        <PushButton onPress={browse}>Get more</PushButton>
      </div>
      <Show when={matching().length > 0} fallback={<p>{emptyText()}</p>}>
        <div class={styles['own']}>
          <VirtualGrid entries={matching()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
            {(habbicon) => (
              <IconCell
                title={findTitle(habbicon())}
                label={findTitle(habbicon())}
                isSelected={false}
                onSelect={() => choose(habbicon().id)}
              >
                <HabbiconImage habbiconId={habbicon().id} loadImage={loadImage} />
              </IconCell>
            )}
          </VirtualGrid>
        </div>
      </Show>
    </div>
  );
};
