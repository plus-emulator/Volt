import { createMemo, onSettled, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { followSource } from '../follow-source.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './habbicon-picker.module.css';
import { listOwnHabbicons } from './list-own-habbicons.ts';

interface HabbiconPickerProps {
  readonly controls: HabbiconControls;
  readonly onChoose: (habbiconId: number) => void;
  readonly onClose: () => void;
}

const CELL_SIZE = 52;

export const HabbiconPicker = (props: HabbiconPickerProps) => {
  const { commands, habbicons, loadImage, loadTitles, openCollection } = props.controls;
  const sets = followSource(habbicons, (source) => source.sets);
  const own = followSource(habbicons, listOwnHabbicons);
  const titles = createMemo(loadTitles);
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
      <Show
        when={own().length > 0}
        fallback={<p>{sets() ? 'You have no habbicons yet.' : 'Loading your habbicons…'}</p>}
      >
        <div class={styles['own']}>
          <VirtualGrid entries={own()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
            {(habbicon) => (
              <IconCell
                title={titles().get(String(habbicon().id)) ?? ''}
                label={titles().get(String(habbicon().id)) ?? ''}
                isSelected={false}
                onSelect={() => choose(habbicon().id)}
              >
                <HabbiconImage habbiconId={habbicon().id} loadImage={loadImage} />
              </IconCell>
            )}
          </VirtualGrid>
        </div>
      </Show>
      <ButtonRow>
        <PushButton onPress={browse}>Get more</PushButton>
      </ButtonRow>
    </div>
  );
};
