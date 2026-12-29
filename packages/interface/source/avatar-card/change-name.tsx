import type { NameVerdict, Player } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface ChangeNameProps {
  readonly avatar: AvatarControls;
  readonly player: Player;
}

const LONGEST_NAME = 15;
const VERDICT_TEXTS: Readonly<Record<NameVerdict, string>> = {
  free: 'This name is free. You cannot easily change it again.',
  short: 'This name is too short. It needs 3 to 15 characters.',
  long: 'This name is too long. It needs 3 to 15 characters.',
  invalid: 'The hotel does not allow this name.',
  taken: 'This name is taken. These may be free:',
};

const NameForm = (props: ChangeNameProps) => {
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
        label="Your new name"
        text={draft()}
        longestText={LONGEST_NAME}
        onInput={setDraft}
        onEnter={() => props.avatar.checkName(draft())}
      />
      <Show
        when={shownAnswer()}
        fallback={
          <PushButton isDisabled={draft() === ''} onPress={() => props.avatar.checkName(draft())}>
            Check name
          </PushButton>
        }
      >
        {(shown) => (
          <>
            <span>{VERDICT_TEXTS[shown().verdict]}</span>
            <For each={shown().suggestions}>
              {(suggestion) => <PushButton onPress={() => check(suggestion)}>{suggestion}</PushButton>}
            </For>
            <Show when={shown().verdict === 'free'}>
              <PushButton isMainAction onPress={() => props.avatar.changeName(shown().name)}>
                Take this name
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
  const [isChoosing, setIsChoosing] = createSignal(false);
  return (
    <Show when={canChange()}>
      <Show when={isChoosing()} fallback={<PushButton onPress={() => setIsChoosing(true)}>Change name</PushButton>}>
        <NameForm {...props} />
      </Show>
    </Show>
  );
};
