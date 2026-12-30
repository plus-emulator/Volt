import { type HabbiconSet, listHabbicons } from '@volt/world';
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { viewNewThings } from '../view-new-things.ts';
import { Well } from '../well/well.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './habbicon-panel.module.css';
import { HabbiconSetPage } from './habbicon-set-page.tsx';
import { HabbiconSetRow } from './habbicon-set-row.tsx';

interface HabbiconPanelProps {
  readonly controls: HabbiconControls;
  readonly onClose: () => void;
}

export const HabbiconPanel = (props: HabbiconPanelProps) => {
  const readText = useWindowTexts();
  const { commands, habbicons, loadTitles } = props.controls;
  const [chosenSetId, setChosenSetId] = createSignal<number>();
  const { newIds } = viewNewThings(props.controls.newThings, 'habbicon');
  const sets = followSource(habbicons, (source) => source.sets ?? []);
  const titles = createMemo(loadTitles);
  const hasNewHabbicon = (set: HabbiconSet): boolean => listHabbicons(set).some(({ id }) => newIds().has(id));
  const shownSet = () => sets().find(({ id }) => id === chosenSetId()) ?? sets().find(hasNewHabbicon) ?? sets()[0];
  const findTitle = ({ code }: HabbiconSet): string =>
    titles().get(code) ?? code.charAt(0).toUpperCase() + code.slice(1);
  onSettled(commands.request);
  return (
    <Panel title={readText('habbicon_book.title')} rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['collection']}>
        <Show when={shownSet()} fallback={readText('habbicon_book.loading')}>
          {(set) => (
            <>
              <Well>
                <div class={styles['sets']}>
                  <For each={sets()} keyed={({ id }) => id}>
                    {(listed) => (
                      <HabbiconSetRow
                        set={listed()}
                        title={findTitle(listed())}
                        isSelected={listed().id === set().id}
                        onSelect={() => setChosenSetId(listed().id)}
                      />
                    )}
                  </For>
                </div>
              </Well>
              <Show when={set().id} keyed>
                <HabbiconSetPage
                  set={set()}
                  title={findTitle(set())}
                  newIds={newIds()}
                  titles={titles()}
                  controls={props.controls}
                />
              </Show>
            </>
          )}
        </Show>
      </div>
    </Panel>
  );
};
