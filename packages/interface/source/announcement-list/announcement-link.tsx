import { createMemo, type Element as SolidElement, Match, Switch } from 'solid-js';
import { isWebAddress } from '../is-web-address.ts';
import type { LinkControls } from '../link-controls.ts';
import { useWording, type Wording } from '../window-texts.tsx';

interface AnnouncementLinkProps {
  readonly url: string;
  readonly title: Wording;
  readonly links: LinkControls;
  readonly children: SolidElement;
}

export const AnnouncementLink = (props: AnnouncementLinkProps) => {
  const write = useWording();
  const canFollow = createMemo(() => props.links.loadReach());
  return (
    <Switch>
      <Match when={isWebAddress(props.url)}>
        <a href={props.url} target="_blank" rel="noreferrer">
          {write(props.title)}
        </a>
      </Match>
      <Match when={canFollow()(props.url)}>{props.children}</Match>
    </Switch>
  );
};
