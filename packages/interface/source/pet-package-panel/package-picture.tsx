import { createSignal, Show } from 'solid-js';

export const PackagePicture = (props: { readonly path: string }) => {
  const [isMissing, setIsMissing] = createSignal(false);
  return (
    <Show when={!isMissing()}>
      <img src={props.path} alt="" onError={() => setIsMissing(true)} />
    </Show>
  );
};
