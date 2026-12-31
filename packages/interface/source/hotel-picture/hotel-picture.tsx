import { createSignal, Show } from 'solid-js';

interface HotelPictureProps {
  readonly url: string;
}

export const HotelPicture = (props: HotelPictureProps) => {
  const [missingUrl, setMissingUrl] = createSignal('');
  return (
    <Show when={props.url !== missingUrl()}>
      <img src={props.url} alt="" onError={() => setMissingUrl(props.url)} />
    </Show>
  );
};
