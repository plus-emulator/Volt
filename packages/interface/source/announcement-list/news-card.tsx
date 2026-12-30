import { createSignal, Show } from 'solid-js';
import { useWording } from '../window-texts.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { AlertCardProps } from './alert-card.tsx';
import { AnnouncementLink } from './announcement-link.tsx';
import styles from './news-card.module.css';

export const NewsCard = (props: AlertCardProps) => {
  const write = useWording();
  const [isPictureMissing, setIsPictureMissing] = createSignal(false);
  return (
    <ModalCard
      look="news"
      frame={props.description.isCritical ? 'brick' : 'light'}
      title={write(props.description.title)}
      field={(close) => (
        <div class={styles['news']}>
          <Show when={props.description.imageUrl && !isPictureMissing()}>
            <img src={props.description.imageUrl} alt="" onError={() => setIsPictureMissing(true)} />
          </Show>
          <div class={styles['story']}>
            <p>{write(props.description.text)}</p>
            <Show when={props.description.link}>
              {(link) => (
                <AnnouncementLink {...link()} links={props.links}>
                  <PushButton
                    onPress={() => {
                      close();
                      props.links.follow(link().url);
                    }}
                  >
                    {write(link().title)}
                  </PushButton>
                </AnnouncementLink>
              )}
            </Show>
          </div>
        </div>
      )}
      onClose={props.onClose}
    >
      {() => undefined}
    </ModalCard>
  );
};
