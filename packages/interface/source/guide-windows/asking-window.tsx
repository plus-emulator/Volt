import type { HelpRequest } from '@volt/world';
import { createSignal, Show, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import type { GuideControls } from '../guide-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './guide-windows.module.css';
import { LargeChoice } from './large-choice.tsx';

interface AskingWindowProps {
  readonly draft: HelpRequest | undefined;
  readonly commands: Pick<GuideControls['commands'], 'ask'>;
  readonly onClose: () => void;
}

const SHORTEST_REQUEST = 15;
const LONGEST_REQUEST = 255;

export const AskingWindow = (props: AskingWindowProps) => {
  const readText = useWindowTexts();
  const fieldLook = useEtchedField();
  const draft = untrack(() => props.draft);
  const [text, setText] = createSignal(draft?.text ?? '');
  const [isTooShort, setIsTooShort] = createSignal(false);
  const send = (): void => {
    const request = text().trim();
    if (request.length < SHORTEST_REQUEST) {
      setIsTooShort(true);
      return;
    }
    props.commands.ask({ kind: draft?.kind ?? 'question', text: request });
    props.onClose();
  };
  return (
    <div class={styles['form']}>
      <p>{readText('guide.help.request.user.create.help')}</p>
      <Show when={isTooShort()}>
        <p class={styles['mistake']} role="alert">
          {readText('guide.help.request.user.create.input.error')}
        </p>
      </Show>
      <div class={[styles['message'], fieldLook]}>
        <LongTextField
          label={readText('guide.help.request.user.create.title')}
          hint={readText('guide.help.request.user.create.input.help')}
          text={text()}
          longestText={LONGEST_REQUEST}
          isFocusedAtOpen
          onInput={setText}
        />
      </div>
      <div class={styles['sending']}>
        <ArtIcon name="guide-asking" title="" />
        <LargeChoice onPress={send}>{readText('guide.help.request.user.create.input.button')}</LargeChoice>
        <LinkButton onPress={props.onClose}>{readText('guide.help.request.user.create.cancel.link')}</LinkButton>
      </div>
    </div>
  );
};
