import { Match, Show, Switch, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { isComposing } from '../is-composing.ts';
import styles from './wired-table.module.css';

export interface WiredCell {
  readonly text: string;
  readonly color?: string;
  readonly hint?: string;
  readonly copiedText?: string;
  readonly question?: { readonly title: string; readonly isAsked: boolean; readonly onAsk: () => void };
  readonly onOpen?: () => void;
  readonly onChange?: ((text: string) => void) | undefined;
}

interface WiredTableCellProps {
  readonly cell: WiredCell;
  readonly title: string;
  readonly share: number;
  readonly alignment: 'start' | undefined;
  readonly isEdited: boolean;
  readonly onEdit: (isEdited: boolean) => void;
}

const CellField = (props: WiredTableCellProps) => {
  const firstText = untrack(() => props.cell.copiedText ?? props.cell.text);
  return (
    <input
      ref={(field) => queueMicrotask(() => field.select())}
      class={styles['field']}
      aria-label={props.title}
      value={firstText}
      readonly={!props.cell.onChange}
      onBlur={() => props.onEdit(false)}
      onKeyDown={(event) => {
        if (isComposing(event) || (event.key !== 'Enter' && event.key !== 'Escape')) return;
        event.stopPropagation();
        if (event.key === 'Enter') props.cell.onChange?.(event.currentTarget.value);
        props.onEdit(false);
      }}
    />
  );
};

export const WiredTableCell = (props: WiredTableCellProps) => (
  <td
    class={styles['cell']}
    aria-label={props.cell.text}
    title={props.cell.hint ?? props.cell.text}
    data-alignment={props.alignment}
    style={{ '--column-share': props.share, '--cell-color': props.cell.color ?? 'inherit' }}
    onDblClick={() => {
      if (props.cell.onChange || props.cell.copiedText !== undefined) props.onEdit(true);
    }}
  >
    <Switch fallback={props.cell.text}>
      <Match when={props.isEdited}>
        <CellField {...props} />
      </Match>
      <Match when={props.cell.onOpen}>
        {(open) => (
          <Show when={props.cell.text}>
            <button class={styles['link']} type="button" onClick={() => open()()}>
              {props.cell.text}
            </button>
          </Show>
        )}
      </Match>
    </Switch>
    <Show when={props.cell.question}>
      {(question) => (
        <button
          class={styles['question']}
          type="button"
          aria-label={question().title}
          aria-expanded={question().isAsked ? 'true' : 'false'}
          onClick={() => question().onAsk()}
        >
          <ArtIcon name="help-mark" title="" />
        </button>
      )}
    </Show>
  </td>
);
