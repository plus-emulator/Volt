import type { FieldText } from './field-text.ts';
import { FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { HolderRow } from '../wired-panel/source-rows.ts';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import styles from './holder-choice.module.css';

export const STACK_HOLDER = -20;

type HolderName = 'furni' | 'users' | 'global' | 'context';

const HOLDER_NAMES: ReadonlyMap<number, HolderName> = new Map([
  [FURNITURE_HOLDER, 'furni'],
  [PLAYER_HOLDER, 'users'],
  [ROOM_HOLDER, 'global'],
  [STACK_HOLDER, 'context'],
]);

export const nameHolder = (holder: number): HolderName => HOLDER_NAMES.get(holder) ?? 'context';

export const titleHolder = (holder: number): FieldText => `wiredfurni.params.sourcetype.${nameHolder(holder)}`;

const PLAIN_CHOICE = 'linear-gradient(var(--color-hovered) 0 0)';

const describePiece = (position: number, count: number, state: string) => {
  const isStart = position === 0;
  const isEnd = position === count - 1;
  return {
    middle: `var(--icon-piece-middle${state}${state && `, ${PLAIN_CHOICE}`})`,
    end: isStart || isEnd ? `var(--art-piece-${isStart ? 'start' : 'end'}${state})` : 'none',
  };
};

export const HolderChoice = (props: { readonly form: WiredForm; readonly row: HolderRow }) => (
  <Show when={props.row.holderAt !== undefined && { at: props.row.holderAt }}>
    {(place) => (
      <div class={styles['holders']}>
        <For each={props.row.holders ?? []}>
          {(holder, position) => {
            const describe = (state: string) => describePiece(position(), props.row.holders?.length ?? 0, state);
            const isChosen = () => props.form.readNumber(place().at) === holder;
            const title = () => props.form.text(titleHolder(holder));
            const rest = () => describe(isChosen() ? `-${nameHolder(holder)}` : '');
            const hovered = () => (isChosen() ? rest() : describe(`-${nameHolder(holder)}-hovered`));
            return (
              <button
                class={styles['holder']}
                type="button"
                title={title()}
                aria-label={title()}
                aria-pressed={isChosen() ? 'true' : 'false'}
                style={{
                  '--middle': rest().middle,
                  '--end': rest().end,
                  '--hovered-middle': hovered().middle,
                  '--hovered-end': hovered().end,
                }}
                onClick={() => props.form.chooseHolder(props.row, holder)}
              >
                <ArtIcon name={`source-${nameHolder(holder)}`} title={title().charAt(0)} />
              </button>
            );
          }}
        </For>
      </div>
    )}
  </Show>
);
