import { createMemo, Match, Show, Switch } from 'solid-js';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { isWebAddress } from '../is-web-address.ts';
import type { LinkControls } from '../link-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { WebLink } from '../push-button/web-link.tsx';

export interface AlertDescription {
  readonly title: string;
  readonly text: string;
  readonly link: { readonly url: string; readonly title: string } | undefined;
}

interface AlertCardProps {
  readonly description: AlertDescription;
  readonly links: LinkControls;
  readonly onClose: () => void;
}

interface AlertLinkProps {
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
        <WebLink address={props.url}>{props.title}</WebLink>
      </Match>
      <Match when={canFollow()(props.url)}>
        <PushButton onPress={props.onFollow}>{props.title}</PushButton>
      </Match>
    </Switch>
  );
};

export const AlertCard = (props: AlertCardProps) => {
  loadPanelArt('alert');
  return (
    <DialogCard
      title={props.description.title}
      text={props.description.text}
      picture="alert-frank"
      onClose={props.onClose}
    >
      {(close) => (
        <>
          <Show when={props.description.link}>
            {(link) => (
              <AlertLink
                {...link()}
                links={props.links}
                onFollow={() => {
                  close();
                  props.links.follow(link().url);
                }}
              />
            )}
          </Show>
          <PushButton onPress={close}>Close</PushButton>
        </>
      )}
    </DialogCard>
  );
};
