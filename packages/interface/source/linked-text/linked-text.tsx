import { createMemo, For, Match, Switch } from 'solid-js';
import { isWebAddress } from '../is-web-address.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { LinkControls } from '../link-controls.ts';
import styles from './linked-text.module.css';
import { readTextPieces, type TextPiece } from './read-text-pieces.ts';

interface LinkedTextProps {
  readonly markup: string;
  readonly links: LinkControls;
  readonly hasStyles?: boolean;
}

const StyledPiece = (props: { readonly piece: TextPiece }) => (
  <span
    class={styles['piece']}
    data-bold={props.piece.isBold ? '' : undefined}
    data-italic={props.piece.isItalic ? '' : undefined}
    data-large={props.piece.isLarge ? '' : undefined}
    style={{ color: props.piece.color }}
  >
    {props.piece.text}
  </span>
);

export const LinkedText = (props: LinkedTextProps) => {
  const canFollow = createMemo(() => props.links.loadReach());
  const markup = createMemo(() => props.markup);
  return (
    <For each={readTextPieces(markup())}>
      {(piece) => {
        const { link = '', text } = piece;
        return (
          <Switch fallback={props.hasStyles ? <StyledPiece piece={piece} /> : text}>
            <Match when={isWebAddress(link)}>
              <a href={link} target="_blank" rel="noreferrer">
                {text}
              </a>
            </Match>
            <Match when={link && canFollow()(link)}>
              <span class={styles['link']}>
                <LinkButton onPress={() => props.links.follow(link)}>{text}</LinkButton>
              </span>
            </Match>
          </Switch>
        );
      }}
    </For>
  );
};
