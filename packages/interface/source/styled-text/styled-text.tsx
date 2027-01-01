import { For, Show } from 'solid-js';
import { fillText } from '../fill-text.ts';
import { readTextPieces } from '../linked-text/read-text-pieces.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface StyledTextProps {
  readonly name: WindowTextKey;
  readonly values?: Readonly<Record<string, string | number>>;
  readonly onFollow?: (link: string) => void;
}

export const StyledText = (props: StyledTextProps) => {
  const readText = useWindowTexts();
  return (
    <For each={readTextPieces(readText(props.name))}>
      {({ isBold, link, text }) => {
        const filled = () => fillText(text, props.values ?? {});
        return (
          <Show when={filled() && props.onFollow && link} fallback={isBold ? <b>{filled()}</b> : filled()}>
            {(followed) => <LinkButton onPress={() => props.onFollow?.(followed())}>{filled()}</LinkButton>}
          </Show>
        );
      }}
    </For>
  );
};
