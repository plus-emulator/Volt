import { createMemo, Match, Show, Switch } from 'solid-js';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { isWebAddress } from '../is-web-address.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { LinkControls } from '../link-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

type AlertLook = 'alert' | 'news';

export interface AlertDescription {
  readonly title: string;
  readonly text: string;
  readonly link: { readonly url: string; readonly title: string } | undefined;
}

interface AlertCardProps {
  readonly look: AlertLook;
  readonly description: AlertDescription;
  readonly links: LinkControls;
  readonly onClose: () => void;
}

interface AlertLinkProps {
  readonly look: AlertLook;
  readonly url: string;
  readonly title: string;
  readonly links: LinkControls;
  readonly onFollow: () => void;
}

const AlertLink = (props: AlertLinkProps) => {
  const canFollow = createMemo(() => props.links.loadReach());
  return (
    <Switch>
      <Match when={isWebAddress(props.url)}>
        <a href={props.url} target="_blank" rel="noreferrer">
          {props.title}
        </a>
      </Match>
      <Match when={canFollow()(props.url)}>
        <Show when={props.look === 'news'} fallback={<LinkButton onPress={props.onFollow}>{props.title}</LinkButton>}>
          <PushButton onPress={props.onFollow}>{props.title}</PushButton>
        </Show>
      </Match>
    </Switch>
  );
};

export const AlertCard = (props: AlertCardProps) => (
  <DialogCard look={props.look} title={props.description.title} text={props.description.text} onClose={props.onClose}>
    {(close) => (
      <>
        <Show when={props.look === 'alert'}>
          <PushButton onPress={close}>Close</PushButton>
        </Show>
        <Show when={props.description.link}>
          {(link) => (
            <AlertLink
              {...link()}
              look={props.look}
              links={props.links}
              onFollow={() => {
                close();
                props.links.follow(link().url);
              }}
            />
          )}
        </Show>
      </>
    )}
  </DialogCard>
);
