import { For, Show } from 'solid-js';
import { fillText } from '../fill-text.ts';
import { readTextPieces } from '../linked-text/read-text-pieces.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface StyledTextProps {
  readonly name: string;
  readonly values?: Readonly<Record<string, string | number>>;
  readonly onFollow?: () => void;
}

export const StyledText = (props: StyledTextProps) => {
  const readText = useWindowTexts();
  return (
    <For each={readTextPieces(readText(props.name))}>
      {({ isBold, link, text }) => {
        const filled = () => fillText(text, props.values ?? {});
        return (
          <Show when={link ? props.onFollow : undefined} fallback={isBold ? <b>{filled()}</b> : filled()}>
            {(follow) => <LinkButton onPress={follow()}>{filled()}</LinkButton>}
          </Show>
        );
      }}
    </For>
  );
};
