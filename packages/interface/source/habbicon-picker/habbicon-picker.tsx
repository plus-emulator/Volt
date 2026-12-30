import type { Habbicons } from '@volt/world';
import { createMemo, createSignal, onSettled, Repeat, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import styles from './habbicon-picker.module.css';
import { listHabbiconRows, measureRows, ROW_HEIGHT } from './list-habbicon-rows.ts';

interface HabbiconPickerProps {
  readonly controls: HabbiconControls;
  readonly onChoose: (habbiconId: number) => void;
  readonly onClose: () => void;
}

const ROW_LENGTH = 5;
const SHORTEST_LIST = 46;
const TALLEST_LIST = 244;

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
  const listHeight = () => Math.min(Math.max(SHORTEST_LIST, measureRows(rows()) + 2), TALLEST_LIST);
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
        <div class={styles['sections']} style={{ 'block-size': `${listHeight()}px` }}>
          <VirtualList
            count={rows().length}
            firstPosition={0}
            likelyRowHeight={ROW_HEIGHT}
            isLastRowOwn={false}
            keyOf={(position) => rows()[position]?.key}
          >
            {(position) => (
              <Show when={rows()[position]}>
                {(row) => (
                  <Show
                    when={row().habbicons}
                    fallback={<h3 class={[styles['title'], position > 0 && styles['later']]}>{row().title}</h3>}
                  >
                    {(shown) => (
                      <div class={styles['row']}>
                        <Repeat count={ROW_LENGTH}>
                          {(cell) => (
                            <Show when={shown()[cell]} fallback={<span class={styles['empty']} />}>
                              {(chosen) => (
                                <button
                                  class={styles['cell']}
                                  type="button"
                                  title={findTitle(String(chosen().id))}
                                  aria-label={findTitle(String(chosen().id))}
                                  onClick={(event) => choose(chosen().id, event.shiftKey)}
                                >
                                  <HabbiconImage habbiconId={chosen().id} />
                                </button>
                              )}
                            </Show>
                          )}
                        </Repeat>
                      </div>
                    )}
                  </Show>
                )}
              </Show>
            )}
          </VirtualList>
        </div>
      </Show>
    </div>
  );
};
