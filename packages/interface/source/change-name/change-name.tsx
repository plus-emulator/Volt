import type { NameVerdict, Player } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface ChangeNameProps {
  readonly avatar: AvatarControls;
  readonly player: Player;
}

const LONGEST_NAME = 15;
const VERDICT_TEXTS = {
  free: 'help.tutorial.name.available',
  short: 'help.tutorial.name.short',
  long: 'help.tutorial.name.long',
  invalid: 'help.tutorial.name.invalid',
  taken: 'help.tutorial.name.taken',
} as const satisfies Record<NameVerdict, unknown>;

const NameForm = (props: ChangeNameProps) => {
  const readText = useWindowTexts();
  const [draft, setDraft] = createSignal('');
  const answer = followSource(props.player, ({ nameCheck }) => nameCheck);
  const shownAnswer = () => (answer()?.name === draft() ? answer() : undefined);
  const check = (name: string): void => {
    setDraft(name);
    props.avatar.checkName(name);
  };
  return (
    <>
      <TextField
        type="text"
        label={readText('help.tutorial.name.input')}
        text={draft()}
        longestText={LONGEST_NAME}
        onInput={setDraft}
        onEnter={() => props.avatar.checkName(draft())}
      />
      <Show
        when={shownAnswer()}
        fallback={
          <PushButton isDisabled={draft() === ''} onPress={() => props.avatar.checkName(draft())}>
            {readText('tutorial.name_change.check')}
          </PushButton>
        }
      >
        {(shown) => (
          <>
            <span>{readText(VERDICT_TEXTS[shown().verdict], { name: shown().name })}</span>
            <For each={shown().suggestions}>
              {(suggestion) => <PushButton onPress={() => check(suggestion)}>{suggestion}</PushButton>}
            </For>
            <Show when={shown().verdict === 'free'}>
              <span>{readText('tutorial.name_change.info.confirm')}</span>
              <PushButton isMainAction onPress={() => props.avatar.changeName(shown().name)}>
                {readText('tutorial.name_change.pick')}
              </PushButton>
            </Show>
          </>
        )}
      </Show>
    </>
  );
};

export const ChangeName = (props: ChangeNameProps) => {
  const canChange = followSource(props.player, ({ details }) => details?.canChangeName ?? false);
  return (
    <Show when={canChange()}>
      <NameForm {...props} />
    </Show>
  );
};
