import { FURNITURE_HOLDER, readPick } from '@volt/world';
import { createEffect, createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { SelectableRow } from '../selectable-row/selectable-row.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { createSubjectNamer } from './create-subject-namer.ts';
import { describeRefusal } from './describe-refusal.ts';
import { describeValue } from './describe-value.ts';
import { repeatRequest } from './repeat-request.ts';
import type { VariablePageProps } from './variable-page-props.ts';
import styles from './wired-menu-panel.module.css';

const ROW_HEIGHT = 28;
const NO_HOLDERS: readonly number[] = [];

export const HolderList = (props: VariablePageProps) => {
  const { commands, menu, picking } = props.controls;
  const nameSubject = createSubjectNamer(props.controls);
  const holders = followSource(menu, ({ content }) => content.holders);
  const refusal = followSource(menu, ({ content }) => content.refusal);
  const shown = createMemo(() => (holders()?.variableId === props.variable.id ? holders() : undefined));
  const subjects = createMemo(() =>
    (shown()?.values.keys().toArray() ?? NO_HOLDERS).map((objectId) => ({ holder: props.variable.holder, objectId })),
  );
  repeatRequest(() => props.variable.id, commands.requestHolders);
  createEffect(
    () => (props.variable.holder === FURNITURE_HOLDER ? subjects() : []),
    (furniture) =>
      picking.highlight(
        furniture.map(({ objectId }) => readPick(objectId)),
        'blue',
      ),
  );
  const describeEmptiness = () => (shown() ? 'Nobody holds it now.' : describeRefusal(refusal()) || 'Loading…');
  return (
    <div class={styles['list']}>
      <Show when={subjects().length > 0} fallback={<p class={styles['text']}>{describeEmptiness()}</p>}>
        <VirtualGrid entries={subjects()} cellHeight={ROW_HEIGHT}>
          {(subject) => (
            <SelectableRow
              label={`Inspect ${nameSubject(subject())}`}
              isSelected={false}
              onSelect={() => props.onInspect(subject())}
            >
              <span class={styles['row']}>
                <span>{nameSubject(subject())}</span>
                <Show when={props.variable.hasValue}>
                  <b>{describeValue(props.variable, shown()?.values.get(subject().objectId))}</b>
                </Show>
              </span>
            </SelectableRow>
          )}
        </VirtualGrid>
      </Show>
    </div>
  );
};
