import { createSignal, Show } from 'solid-js';

interface PictureChoiceProps {
  readonly class?: string | undefined;
  readonly urls: readonly string[];
}

export const PictureChoice = (props: PictureChoiceProps) => {
  const [missingUrls, setMissingUrls] = createSignal<ReadonlySet<string>>(new Set());
  const url = (): string | undefined => props.urls.find((candidate) => !missingUrls().has(candidate));
  return (
    <Show when={url()}>
      {(shown) => (
        <img
          class={props.class}
          src={shown()}
          alt=""
          decoding="async"
          onError={() => setMissingUrls((missing) => new Set([...missing, shown()]))}
        />
      )}
    </Show>
  );
};
