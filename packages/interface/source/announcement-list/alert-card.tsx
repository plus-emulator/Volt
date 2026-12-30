import { Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import type { LinkControls } from '../link-controls.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWording, type Wording } from '../window-texts.tsx';
import styles from './alert-card.module.css';
import { AnnouncementLink } from './announcement-link.tsx';

export interface AlertDescription {
  readonly look?: 'staff' | 'summarised';
  readonly title: Wording;
  readonly summary?: Wording;
  readonly text: Wording;
  readonly link?: { readonly url: string; readonly title: Wording } | undefined;
  readonly imageUrl?: string | undefined;
  readonly isCritical?: boolean;
  readonly canPlayOn?: boolean;
}

export interface AlertCardProps {
  readonly description: AlertDescription;
  readonly links: LinkControls;
  readonly onClose: () => void;
}

export const AlertCard = (props: AlertCardProps) => {
  const write = useWording();
  return (
    <ModalCard
      look={props.description.look && 'alert'}
      hasPicture={props.description.look === 'staff'}
      canPlayOn={props.description.canPlayOn}
      title={write(props.description.title)}
      text={props.description.summary ? undefined : write(props.description.text)}
      field={() => (
        <Show when={props.description.summary}>
          {(summary) => (
            <div class={styles['summarised']}>
              <h3>{write(summary())}</h3>
              <p>{write(props.description.text)}</p>
            </div>
          )}
        </Show>
      )}
      onClose={props.onClose}
    >
      {(close) => (
        <>
          <PushButton onPress={close}>
            {write({ key: props.description.look ? 'alert.close.button' : 'generic.ok' })}
          </PushButton>
          <Show when={props.description.link}>
            {(link) => (
              <AnnouncementLink {...link()} links={props.links}>
                <LinkButton
                  onPress={() => {
                    close();
                    props.links.follow(link().url);
                  }}
                >
                  {write(link().title)}
                </LinkButton>
              </AnnouncementLink>
            )}
          </Show>
        </>
      )}
    </ModalCard>
  );
};
