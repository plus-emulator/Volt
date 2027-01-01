import { createEffect, createSignal } from 'solid-js';
import styles from './awaited-badge.module.css';

export const AwaitedBadge = (props: { readonly url: string }) => {
  let picture: HTMLImageElement | undefined;
  const [arrivedUrl, setArrivedUrl] = createSignal<string>();
  createEffect(
    () => props.url,
    (url) => {
      if (picture?.complete && picture.naturalWidth > 0) setArrivedUrl(url);
    },
  );
  return (
    <span class={styles['place']} data-arrived={arrivedUrl() === props.url ? '' : undefined}>
      <img
        ref={(element) => {
          picture = element;
        }}
        src={props.url}
        alt=""
        decoding="async"
        onLoad={() => setArrivedUrl(props.url)}
      />
    </span>
  );
};
