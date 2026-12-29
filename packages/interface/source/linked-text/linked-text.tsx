import { createMemo, For, Match, Switch } from 'solid-js';
import { isWebAddress } from '../is-web-address.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { LinkControls } from '../link-controls.ts';
import { readTextPieces } from './read-text-pieces.ts';

interface LinkedTextProps {
  readonly markup: string;
  readonly links: LinkControls;
}

export const LinkedText = (props: LinkedTextProps) => {
  const canFollow = createMemo(() => props.links.loadReach());
  const markup = createMemo(() => props.markup);
  return (
    <For each={readTextPieces(markup())}>
      {({ link = '', text }) => (
        <Switch fallback={text}>
          <Match when={isWebAddress(link)}>
            <a href={link} target="_blank" rel="noreferrer">
              {text}
            </a>
          </Match>
          <Match when={link && canFollow()(link)}>
            <LinkButton onPress={() => props.links.follow(link)}>{text}</LinkButton>
          </Match>
        </Switch>
      )}
    </For>
  );
};
