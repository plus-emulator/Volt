import type { Snowstorm, SnowstormRefusal } from '@volt/world';
import { Show } from 'solid-js';
import { dismiss, hideDismissed } from '../dismissals.ts';
import { followSource } from '../follow-source.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

const REFUSAL_KEYS: Readonly<Record<SnowstormRefusal, WindowTextKey>> = {
  alreadyPlaying: 'snowwar.error.has_active_instance',
  noMatchesLeft: 'snowwar.error.no_free_games_left',
  failed: 'snowwar.error.generic',
};

export const JoiningRefusal = (props: { readonly snowstorm: Snowstorm }) => {
  const readText = useWindowTexts();
  const refusal = followSource(props.snowstorm, ({ facts }) => facts.refusal);
  return (
    <Show when={hideDismissed(refusal())}>
      {(shown) => <PlainAlert text={readText(REFUSAL_KEYS[shown().reason])} onClose={() => dismiss(shown())} />}
    </Show>
  );
};
