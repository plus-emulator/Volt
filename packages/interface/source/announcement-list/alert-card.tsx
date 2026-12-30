import { Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import type { LinkControls } from '../link-controls.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { AnnouncementLink } from './announcement-link.tsx';

export interface AlertDescription {
  readonly title: string;
  readonly text: string;
  readonly link?: { readonly url: string; readonly title: string } | undefined;
  readonly imageUrl?: string | undefined;
  readonly isCritical?: boolean;
}

export interface AlertCardProps {
  readonly description: AlertDescription;
  readonly links: LinkControls;
  readonly onClose: () => void;
}

export const AlertCard = (props: AlertCardProps) => (
  <ModalCard look="alert" title={props.description.title} text={props.description.text} onClose={props.onClose}>
    {(close) => (
      <>
        <PushButton onPress={close}>Close</PushButton>
        <Show when={props.description.link}>
          {(link) => (
            <AnnouncementLink {...link()} links={props.links}>
              <LinkButton
                onPress={() => {
                  close();
                  props.links.follow(link().url);
                }}
              >
                {link().title}
              </LinkButton>
            </AnnouncementLink>
          )}
        </Show>
      </>
    )}
  </ModalCard>
);
