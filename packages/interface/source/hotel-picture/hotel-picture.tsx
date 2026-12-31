import { createSignal, Show } from 'solid-js';

interface HotelPictureProps {
  readonly class?: string | undefined;
  readonly url: string;
  readonly delay?: number;
}

export const HotelPicture = (props: HotelPictureProps) => {
  const [missingUrl, setMissingUrl] = createSignal('');
  return (
    <Show when={missingUrl() !== props.url}>
      <img
        class={props.class}
        src={props.url}
        alt=""
        decoding="async"
        style={{ 'animation-delay': props.delay === undefined ? undefined : `${props.delay}ms` }}
        onError={() => setMissingUrl(props.url)}
      />
    </Show>
  );
};
