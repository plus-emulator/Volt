import { createMemo, type Element as SolidElement, Match, Switch } from 'solid-js';
import { isWebAddress } from '../is-web-address.ts';
import type { LinkControls } from '../link-controls.ts';

interface AnnouncementLinkProps {
  readonly url: string;
  readonly title: string;
  readonly links: LinkControls;
  readonly children: SolidElement;
}

export const AnnouncementLink = (props: AnnouncementLinkProps) => {
  const canFollow = createMemo(() => props.links.loadReach());
  return (
    <Switch>
      <Match when={isWebAddress(props.url)}>
        <a href={props.url} target="_blank" rel="noreferrer">
          {props.title}
        </a>
      </Match>
      <Match when={canFollow()(props.url)}>{props.children}</Match>
    </Switch>
  );
};
