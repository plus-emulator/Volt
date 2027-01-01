import type { NewThingId } from '@volt/world';
import { Repeat, Show } from 'solid-js';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import styles from './habbicon-picker.module.css';
import type { HabbiconRow } from './list-habbicon-rows.ts';

const ROW_LENGTH = 5;

interface HabbiconSectionRowProps {
  readonly row: HabbiconRow;
  readonly isLater: boolean;
  readonly newIds: ReadonlySet<NewThingId>;
  readonly findTitle: (code: string) => string;
  readonly onChoose: (habbiconId: number, isKeptOpen: boolean) => void;
}

export const HabbiconSectionRow = (props: HabbiconSectionRowProps) => (
  <Show
    when={props.row.habbicons}
    fallback={<h3 class={[styles['title'], props.isLater && styles['later']]}>{props.row.title}</h3>}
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
                  title={props.findTitle(String(chosen().id))}
                  aria-label={props.findTitle(String(chosen().id))}
                  onClick={(event) => props.onChoose(chosen().id, event.shiftKey)}
                >
                  <HabbiconImage habbiconId={chosen().id} />
                  <CountBadge count={props.newIds.has(chosen().id) ? 1 : 0} label="new" />
                </button>
              )}
            </Show>
          )}
        </Repeat>
      </div>
    )}
  </Show>
);
